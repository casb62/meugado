package com.casb.meugado.service;

import com.casb.meugado.dto.OfertaRequestDTO;
import com.casb.meugado.dto.OfertaResponseDTO;
import com.casb.meugado.model.Fazenda;
import com.casb.meugado.model.Oferta;
import com.casb.meugado.model.Usuario;
import com.casb.meugado.model.enums.StatusOferta;
import com.casb.meugado.repository.FazendaRepository;
import com.casb.meugado.repository.OfertaRepository;
import com.casb.meugado.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class OfertaService {

    @Autowired
    private OfertaRepository ofertaRepository;

    @Autowired
    private FazendaRepository fazendaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public List<OfertaResponseDTO> listarTodas() {
        return ofertaRepository.findAllByOrderByCriadoEmDesc()
                .stream().map(OfertaResponseDTO::new).toList();
    }

    @Transactional(readOnly = true)
    public List<OfertaResponseDTO> listarAtivas() {
        return ofertaRepository.findByStatusOrderByCriadoEmDesc(StatusOferta.ATIVA)
                .stream().map(OfertaResponseDTO::new).toList();
    }

    @Transactional(readOnly = true)
    public OfertaResponseDTO buscarPorId(Long id) {
        Oferta oferta = ofertaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Oferta não encontrada."));
        return new OfertaResponseDTO(oferta);
    }

    @Transactional
    public OfertaResponseDTO criar(OfertaRequestDTO dto) {
        Fazenda fazenda = fazendaRepository.findById(dto.fazendaId())
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada."));

        Usuario usuario = obterUsuarioLogadoOuPadrao();

        Oferta oferta = new Oferta();
        oferta.setUsuario(usuario);
        oferta.setStatus(StatusOferta.ATIVA);
        copiarDtoParaEntidade(dto, oferta, fazenda);

        return new OfertaResponseDTO(ofertaRepository.save(oferta));
    }

    @Transactional
    public OfertaResponseDTO atualizar(Long id, OfertaRequestDTO dto) {
        Oferta oferta = ofertaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Oferta não encontrada."));
        Fazenda fazenda = fazendaRepository.findById(dto.fazendaId())
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada."));

        copiarDtoParaEntidade(dto, oferta, fazenda);
        if (dto.status() != null) {
            oferta.setStatus(dto.status());
        }

        return new OfertaResponseDTO(ofertaRepository.save(oferta));
    }

    @Transactional
    public OfertaResponseDTO alterarStatus(Long id, StatusOferta novoStatus) {
        Oferta oferta = ofertaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Oferta não encontrada."));
        oferta.setStatus(novoStatus);
        return new OfertaResponseDTO(ofertaRepository.save(oferta));
    }

    @Transactional
    public void deletar(Long id) {
        if (!ofertaRepository.existsById(id)) {
            throw new EntityNotFoundException("Oferta não encontrada.");
        }
        ofertaRepository.deleteById(id);
    }

    private void copiarDtoParaEntidade(OfertaRequestDTO dto, Oferta oferta, Fazenda fazenda) {
        oferta.setFazenda(fazenda);
        oferta.setTipoOferta(dto.tipoOferta());
        oferta.setTitulo(dto.titulo().trim());
        oferta.setDescricao(dto.descricao().trim());
        oferta.setRacaCategoria(dto.racaCategoria() != null && !dto.racaCategoria().isBlank() ? dto.racaCategoria().trim() : null);
        oferta.setQuantidade(dto.quantidade());
        oferta.setPesoMedioArrobas(dto.pesoMedioArrobas());
        oferta.setValorUnitario(dto.valorUnitario());
        oferta.setTelefoneContato(dto.telefoneContato().trim());
        oferta.setUrlImagem(dto.urlImagem() != null && !dto.urlImagem().isBlank() ? dto.urlImagem().trim() : null);
    }

    private Usuario obterUsuarioLogadoOuPadrao() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            return usuarioRepository.findByEmail(auth.getName())
                    .orElseGet(() -> usuarioRepository.findAll().stream().findFirst()
                            .orElseThrow(() -> new EntityNotFoundException("Nenhum usuário cadastrado.")));
        }
        return usuarioRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new EntityNotFoundException("Nenhum usuário cadastrado."));
    }
}
