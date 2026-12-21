package com.casb.meugado.service;

import com.casb.meugado.dto.VacinaRequestDTO;
import com.casb.meugado.dto.VacinaResponseDTO;
import com.casb.meugado.model.Fazenda;
import com.casb.meugado.model.Parceiro;
import com.casb.meugado.model.Vacina;
import com.casb.meugado.repository.FazendaRepository;
import com.casb.meugado.repository.ParceiroRepository;
import com.casb.meugado.repository.VacinaRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class VacinaService {

    @Autowired
    private VacinaRepository vacinaRepository;

    @Autowired
    private FazendaRepository fazendaRepository;

    @Autowired
    private ParceiroRepository parceiroRepository;

    @Transactional(readOnly = true)
    public List<VacinaResponseDTO> listarTodas() {
        return vacinaRepository.findAll().stream().map(VacinaResponseDTO::new).toList();
    }

    @Transactional(readOnly = true)
    public List<VacinaResponseDTO> listarPorFazenda(Long fazendaId) {
        return vacinaRepository.findByFazendaIdOrderByNomeAsc(fazendaId)
                .stream().map(VacinaResponseDTO::new).toList();
    }

    @Transactional(readOnly = true)
    public VacinaResponseDTO buscarPorId(Long id) {
        Vacina vacina = vacinaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Vacina não encontrada com o ID: " + id));
        return new VacinaResponseDTO(vacina);
    }

    @Transactional
    public VacinaResponseDTO criar(VacinaRequestDTO dto) {
        Fazenda fazenda = fazendaRepository.findById(dto.fazendaId())
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada."));

        Vacina vacina = new Vacina();
        copiarDtoParaEntidade(dto, vacina, fazenda);

        return new VacinaResponseDTO(vacinaRepository.save(vacina));
    }

    @Transactional
    public VacinaResponseDTO atualizar(Long id, VacinaRequestDTO dto) {
        Vacina vacina = vacinaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Vacina não encontrada."));

        Fazenda fazenda = fazendaRepository.findById(dto.fazendaId())
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada."));

        copiarDtoParaEntidade(dto, vacina, fazenda);

        return new VacinaResponseDTO(vacinaRepository.save(vacina));
    }

    @Transactional
    public void deletar(Long id) {
        if (!vacinaRepository.existsById(id)) {
            throw new EntityNotFoundException("Vacina não encontrada.");
        }
        try {
            vacinaRepository.deleteById(id);
            vacinaRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new IllegalStateException("Não é possível excluir esta vacina pois já existem aplicações registradas no rebanho.");
        }
    }

    private void copiarDtoParaEntidade(VacinaRequestDTO dto, Vacina vacina, Fazenda fazenda) {
        vacina.setFazenda(fazenda);
        Parceiro fornecedor = dto.fornecedorId() != null
                ? parceiroRepository.findById(dto.fornecedorId()).orElse(null)
                : null;
        vacina.setFornecedor(fornecedor);
        vacina.setNome(dto.nome().trim());
        vacina.setLaboratorio(dto.laboratorio() != null ? dto.laboratorio().trim() : null);
        vacina.setDoencaAlvo(dto.doencaAlvo() != null ? dto.doencaAlvo().trim() : null);
        vacina.setObrigatoria(dto.obrigatoria());
        vacina.setNumeroLote(dto.numeroLote().trim());
        vacina.setDataValidade(dto.dataValidade());
        vacina.setDosesEstoque(dto.dosesEstoque());
        vacina.setCarenciaAbateDias(dto.carenciaAbateDias());
        vacina.setIntervaloReforcoDias(dto.intervaloReforcoDias());
    }
}
