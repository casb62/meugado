package com.casb.meugado.service;

import com.casb.meugado.dto.AplicacaoVacinaRequestDTO;
import com.casb.meugado.dto.AplicacaoVacinaResponseDTO;
import com.casb.meugado.model.Animal;
import com.casb.meugado.model.AplicacaoVacina;
import com.casb.meugado.model.Usuario;
import com.casb.meugado.model.Vacina;
import com.casb.meugado.repository.AnimalRepository;
import com.casb.meugado.repository.AplicacaoVacinaRepository;
import com.casb.meugado.repository.UsuarioRepository;
import com.casb.meugado.repository.VacinaRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AplicacaoVacinaService {

    @Autowired
    private AplicacaoVacinaRepository aplicacaoRepository;

    @Autowired
    private AnimalRepository animalRepository;

    @Autowired
    private VacinaRepository vacinaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public List<AplicacaoVacinaResponseDTO> listarPorFazenda(Long fazendaId) {
        return aplicacaoRepository.findByAnimalFazendaIdOrderByDataAplicacaoDesc(fazendaId)
                .stream().map(AplicacaoVacinaResponseDTO::new).toList();
    }

    @Transactional(readOnly = true)
    public List<AplicacaoVacinaResponseDTO> listarTodas() {
        return aplicacaoRepository.findAll()
                .stream().map(AplicacaoVacinaResponseDTO::new).toList();
    }

    @Transactional
    public AplicacaoVacinaResponseDTO registrar(AplicacaoVacinaRequestDTO dto) {
        Animal animal = animalRepository.findById(dto.animalId())
                .orElseThrow(() -> new EntityNotFoundException("Animal não encontrado."));

        Vacina vacina = vacinaRepository.findById(dto.vacinaId())
                .orElseThrow(() -> new EntityNotFoundException("Vacina não encontrada."));

        if (vacina.getDosesEstoque() <= 0) {
            throw new IllegalArgumentException("Estoque zerado para a vacina selecionada.");
        }

        if (vacina.getDataValidade().isBefore(dto.dataAplicacao())) {
            throw new IllegalArgumentException("Este lote de vacina está vencido (" + vacina.getDataValidade() + ").");
        }

        Usuario usuario = obterUsuarioLogadoOuPadrao();

        // Desconta 1 dose do estoque
        vacina.setDosesEstoque(vacina.getDosesEstoque() - 1);
        vacinaRepository.save(vacina);

        AplicacaoVacina aplicacao = new AplicacaoVacina();
        aplicacao.setAnimal(animal);
        aplicacao.setVacina(vacina);
        aplicacao.setUsuario(usuario);
        aplicacao.setDataAplicacao(dto.dataAplicacao());
        aplicacao.setVeterinarioResponsavel(dto.veterinarioResponsavel() != null ? dto.veterinarioResponsavel().trim() : null);
        aplicacao.setObservacoes(dto.observacoes() != null ? dto.observacoes().trim() : null);

        // Calcula automaticamente a data do próximo reforço
        if (vacina.getIntervaloReforcoDias() != null && vacina.getIntervaloReforcoDias() > 0) {
            aplicacao.setDataProximoReforco(dto.dataAplicacao().plusDays(vacina.getIntervaloReforcoDias()));
        }

        return new AplicacaoVacinaResponseDTO(aplicacaoRepository.save(aplicacao));
    }

    private Usuario obterUsuarioLogadoOuPadrao() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            return usuarioRepository.findByEmail(auth.getName())
                    .orElseGet(() -> usuarioRepository.findAll().stream().findFirst()
                            .orElseThrow(() -> new EntityNotFoundException("Nenhum usuário cadastrado no sistema.")));
        }
        return usuarioRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new EntityNotFoundException("Nenhum usuário cadastrado no sistema para vincular à aplicação."));
    }
}
