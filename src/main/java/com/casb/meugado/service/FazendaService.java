package com.casb.meugado.service;

import com.casb.meugado.dto.FazendaRequestDTO;
import com.casb.meugado.dto.FazendaResponseDTO;
import com.casb.meugado.model.Fazenda;
import com.casb.meugado.repository.FazendaRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class FazendaService {
	
	@Autowired
    private FazendaRepository fazendaRepository;

    @Transactional(readOnly = true)
    public List<FazendaResponseDTO> listarTodas() {
        return fazendaRepository.findAll()
                .stream()
                .map(FazendaResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public FazendaResponseDTO buscarPorId(Long id) {
        Fazenda fazenda = fazendaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada com o ID: " + id));
        return new FazendaResponseDTO(fazenda);
    }
    
    @Transactional
    public FazendaResponseDTO criar(FazendaRequestDTO dto) {
        Fazenda fazenda = new Fazenda();
        copiarDtoParaEntidade(dto, fazenda);
        
        Fazenda salva = fazendaRepository.save(fazenda);
        return new FazendaResponseDTO(salva);
    }

    @Transactional
    public FazendaResponseDTO atualizar(Long id, FazendaRequestDTO dto) {
        Fazenda fazenda = fazendaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada com o ID: " + id));
        
        copiarDtoParaEntidade(dto, fazenda);
        
        Fazenda atualizada = fazendaRepository.save(fazenda);
        return new FazendaResponseDTO(atualizada);
    }
    
    @Transactional
    public void deletar(Long id) {
        if (!fazendaRepository.existsById(id)) {
            throw new EntityNotFoundException("Fazenda não encontrada com o ID: " + id);
        }
        fazendaRepository.deleteById(id);
    }

    private void copiarDtoParaEntidade(FazendaRequestDTO dto, Fazenda fazenda) {
        fazenda.setNome(dto.nome());
        fazenda.setCpfCnpjProprietario(dto.cpfCnpjProprietario());
        fazenda.setInscricaoEstadual(dto.inscricaoEstadual());
        fazenda.setMunicipio(dto.municipio());
        fazenda.setUf(dto.uf().toUpperCase()); // Garante UF em maiúsculo (ex: "SP")
        fazenda.setAreaTotalHa(dto.areaTotalHa());
    }
}