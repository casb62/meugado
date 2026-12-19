package com.casb.meugado.service;

import com.casb.meugado.dto.PiqueteRequestDTO;
import com.casb.meugado.dto.PiqueteResponseDTO;
import com.casb.meugado.model.Fazenda;
import com.casb.meugado.model.Piquete;
import com.casb.meugado.model.enums.StatusPiquete;
import com.casb.meugado.repository.FazendaRepository;
import com.casb.meugado.repository.PiqueteRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class PiqueteService {
	
	@Autowired
    private PiqueteRepository piqueteRepository;

    @Autowired
    private FazendaRepository fazendaRepository;

    @Transactional(readOnly = true)
    public List<PiqueteResponseDTO> listarTodos() {
        return piqueteRepository.findAll()
                .stream()
                .map(PiqueteResponseDTO::new)
                .toList();
    }
    
    @Transactional(readOnly = true)
    public List<PiqueteResponseDTO> listarPorFazenda(Long fazendaId) {
        return piqueteRepository.findByFazendaIdOrderByNomeAsc(fazendaId)
                .stream()
                .map(PiqueteResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public PiqueteResponseDTO buscarPorId(Long id) {
        Piquete piquete = piqueteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Piquete não encontrado com o ID: " + id));
        return new PiqueteResponseDTO(piquete);
    }
    
    @Transactional
    public PiqueteResponseDTO criar(PiqueteRequestDTO dto) {
        Fazenda fazenda = fazendaRepository.findById(dto.fazendaId())
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada com o ID: " + dto.fazendaId()));

        if (piqueteRepository.existsByFazendaIdAndNomeIgnoreCase(dto.fazendaId(), dto.nome().trim())) {
            throw new IllegalArgumentException("Já existe um piquete com este nome nesta fazenda.");
        }

        validarAreaDisponivel(fazenda, dto.areaHa(), null);

        Piquete piquete = new Piquete();
        copiarDtoParaEntidade(dto, piquete, fazenda);

        return new PiqueteResponseDTO(piqueteRepository.save(piquete));
    }
    
    @Transactional
    public PiqueteResponseDTO atualizar(Long id, PiqueteRequestDTO dto) {
        Piquete piquete = piqueteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Piquete não encontrado com o ID: " + id));

        Fazenda fazenda = fazendaRepository.findById(dto.fazendaId())
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada com o ID: " + dto.fazendaId()));

        if (piqueteRepository.existsByFazendaIdAndNomeIgnoreCaseAndIdNot(dto.fazendaId(), dto.nome().trim(), id)) {
            throw new IllegalArgumentException("Já existe outro piquete com este nome nesta fazenda.");
        }

        validarAreaDisponivel(fazenda, dto.areaHa(), id);

        copiarDtoParaEntidade(dto, piquete, fazenda);

        return new PiqueteResponseDTO(piqueteRepository.save(piquete));
    }
    
    @Transactional
    public void deletar(Long id) {
        if (!piqueteRepository.existsById(id)) {
            throw new EntityNotFoundException("Piquete não encontrado com o ID: " + id);
        }
        piqueteRepository.deleteById(id);
    }
    
    private void validarAreaDisponivel(Fazenda fazenda, BigDecimal novaArea, Long piqueteIgnoradoId) {
        BigDecimal somaAtual = piqueteRepository.findByFazendaIdOrderByNomeAsc(fazenda.getId())
                .stream()
                .filter(p -> piqueteIgnoradoId == null || !p.getId().equals(piqueteIgnoradoId))
                .map(Piquete::getAreaHa)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (somaAtual.add(novaArea).compareTo(fazenda.getAreaTotalHa()) > 0) {
            throw new IllegalArgumentException(
                "A soma das áreas dos piquetes ultrapassa a área total da fazenda (" + fazenda.getAreaTotalHa() + " ha)."
            );
        }
    }
    
    private void copiarDtoParaEntidade(PiqueteRequestDTO dto, Piquete piquete, Fazenda fazenda) {
        piquete.setFazenda(fazenda);
        piquete.setNome(dto.nome().trim());
        piquete.setAreaHa(dto.areaHa());
        piquete.setTipoCapim(dto.tipoCapim() != null ? dto.tipoCapim().trim() : null);
        piquete.setCapacidadeUa(dto.capacidadeUa());
        piquete.setStatus(dto.status());
        // Limpa a data de ocupação automaticamente se o piquete não estiver EM_USO
        piquete.setDataInicioOcupacao(dto.status() == StatusPiquete.EM_USO ? dto.dataInicioOcupacao() : null);
    }
}