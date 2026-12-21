package com.casb.meugado.service;

import com.casb.meugado.dto.ParceiroRequestDTO;
import com.casb.meugado.dto.ParceiroResponseDTO;
import com.casb.meugado.model.Parceiro;
import com.casb.meugado.repository.ParceiroRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ParceiroService {

    @Autowired
    private ParceiroRepository parceiroRepository;

    @Transactional(readOnly = true)
    public List<ParceiroResponseDTO> listarTodos() {
        return parceiroRepository.findAllByOrderByNomeRazaoSocialAsc()
                .stream()
                .map(ParceiroResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ParceiroResponseDTO> listarClientes() {
        return parceiroRepository.findByEhClienteTrueOrderByNomeRazaoSocialAsc()
                .stream()
                .map(ParceiroResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ParceiroResponseDTO> listarFornecedores() {
        return parceiroRepository.findByEhFornecedorTrueOrderByNomeRazaoSocialAsc()
                .stream()
                .map(ParceiroResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public ParceiroResponseDTO buscarPorId(Long id) {
        Parceiro parceiro = parceiroRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Parceiro não encontrado com o ID: " + id));
        return new ParceiroResponseDTO(parceiro);
    }

    @Transactional
    public ParceiroResponseDTO criar(ParceiroRequestDTO dto) {
        validarPapel(dto);

        if (parceiroRepository.existsByCpfCnpj(dto.cpfCnpj().trim())) {
            throw new IllegalArgumentException("Já existe um parceiro cadastrado com este CPF/CNPJ.");
        }

        Parceiro parceiro = new Parceiro();
        copiarDtoParaEntidade(dto, parceiro);

        return new ParceiroResponseDTO(parceiroRepository.save(parceiro));
    }

    @Transactional
    public ParceiroResponseDTO atualizar(Long id, ParceiroRequestDTO dto) {
        validarPapel(dto);

        Parceiro parceiro = parceiroRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Parceiro não encontrado com o ID: " + id));

        if (parceiroRepository.existsByCpfCnpjAndIdNot(dto.cpfCnpj().trim(), id)) {
            throw new IllegalArgumentException("Já existe outro parceiro cadastrado com este CPF/CNPJ.");
        }

        copiarDtoParaEntidade(dto, parceiro);

        return new ParceiroResponseDTO(parceiroRepository.save(parceiro));
    }

    @Transactional
    public void deletar(Long id) {
        if (!parceiroRepository.existsById(id)) {
            throw new EntityNotFoundException("Parceiro não encontrado com o ID: " + id);
        }
        try {
            parceiroRepository.deleteById(id);
            parceiroRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new IllegalStateException("Não é possível excluir este parceiro pois existem compras, vendas ou vacinas vinculadas a ele.");
        }
    }

    private void validarPapel(ParceiroRequestDTO dto) {
        if (!Boolean.TRUE.equals(dto.ehCliente()) && !Boolean.TRUE.equals(dto.ehFornecedor())) {
            throw new IllegalArgumentException("O parceiro deve ser marcado como Cliente, Fornecedor ou ambos.");
        }
    }

    private void copiarDtoParaEntidade(ParceiroRequestDTO dto, Parceiro parceiro) {
        parceiro.setTipoPessoa(dto.tipoPessoa());
        parceiro.setNomeRazaoSocial(dto.nomeRazaoSocial().trim());
        parceiro.setCpfCnpj(dto.cpfCnpj().trim());
        parceiro.setInscricaoEstadual(dto.inscricaoEstadual() != null && !dto.inscricaoEstadual().isBlank() ? dto.inscricaoEstadual().trim() : null);
        parceiro.setCodigoEstabelecimento(dto.codigoEstabelecimento() != null && !dto.codigoEstabelecimento().isBlank() ? dto.codigoEstabelecimento().trim() : null);
        parceiro.setEhCliente(dto.ehCliente());
        parceiro.setEhFornecedor(dto.ehFornecedor());
        parceiro.setCategoria(dto.categoria());
        parceiro.setTelefone(dto.telefone() != null && !dto.telefone().isBlank() ? dto.telefone().trim() : null);
        parceiro.setEmail(dto.email() != null && !dto.email().isBlank() ? dto.email().trim() : null);
        parceiro.setMunicipio(dto.municipio() != null && !dto.municipio().isBlank() ? dto.municipio().trim() : null);
        parceiro.setUf(dto.uf() != null && !dto.uf().isBlank() ? dto.uf().trim().toUpperCase() : null);
    }
}
