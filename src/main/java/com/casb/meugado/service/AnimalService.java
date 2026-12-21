package com.casb.meugado.service;

import com.casb.meugado.dto.AnimalBaixaDTO;
import com.casb.meugado.dto.AnimalRequestDTO;
import com.casb.meugado.dto.AnimalResponseDTO;
import com.casb.meugado.model.Animal;
import com.casb.meugado.model.Fazenda;
import com.casb.meugado.model.Parceiro;
import com.casb.meugado.model.Piquete;
import com.casb.meugado.model.enums.StatusAnimal;
import com.casb.meugado.model.enums.TipoOrigemAnimal;
import com.casb.meugado.repository.AnimalRepository;
import com.casb.meugado.repository.FazendaRepository;
import com.casb.meugado.repository.ParceiroRepository;
import com.casb.meugado.repository.PiqueteRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AnimalService {

    @Autowired
    private AnimalRepository animalRepository;

    @Autowired
    private FazendaRepository fazendaRepository;

    @Autowired
    private PiqueteRepository piqueteRepository;

    @Autowired
    private ParceiroRepository parceiroRepository;

    @Transactional(readOnly = true)
    public List<AnimalResponseDTO> listarTodos() {
        return animalRepository.findAll()
                .stream()
                .map(AnimalResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AnimalResponseDTO> listarPorFazenda(Long fazendaId) {
        return animalRepository.findByFazendaIdOrderByBrincoAsc(fazendaId)
                .stream()
                .map(AnimalResponseDTO::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public AnimalResponseDTO buscarPorId(Long id) {
        Animal animal = animalRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Animal não encontrado com o ID: " + id));
        return new AnimalResponseDTO(animal);
    }

    @Transactional
    public AnimalResponseDTO criar(AnimalRequestDTO dto) {
        Fazenda fazenda = fazendaRepository.findById(dto.fazendaId())
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada."));

        if (animalRepository.existsByFazendaIdAndBrincoIgnoreCase(dto.fazendaId(), dto.brinco().trim())) {
            throw new IllegalArgumentException("Já existe um animal cadastrado com este brinco nesta fazenda.");
        }

        Animal animal = new Animal();
        animal.setStatus(StatusAnimal.ATIVO);
        copiarDtoParaEntidade(dto, animal, fazenda);

        return new AnimalResponseDTO(animalRepository.save(animal));
    }

    @Transactional
    public AnimalResponseDTO atualizar(Long id, AnimalRequestDTO dto) {
        Animal animal = animalRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Animal não encontrado."));

        Fazenda fazenda = fazendaRepository.findById(dto.fazendaId())
                .orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada."));

        if (animalRepository.existsByFazendaIdAndBrincoIgnoreCaseAndIdNot(dto.fazendaId(), dto.brinco().trim(), id)) {
            throw new IllegalArgumentException("Já existe outro animal com este brinco nesta fazenda.");
        }

        copiarDtoParaEntidade(dto, animal, fazenda);

        return new AnimalResponseDTO(animalRepository.save(animal));
    }

    @Transactional
    public AnimalResponseDTO registrarBaixa(Long id, AnimalBaixaDTO dto) {
        if (dto.status() == StatusAnimal.ATIVO) {
            throw new IllegalArgumentException("Para dar baixa, selecione o status VENDIDO ou MORTO.");
        }

        Animal animal = animalRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Animal não encontrado."));

        animal.setStatus(dto.status());
        animal.setDataBaixa(dto.dataBaixa());
        animal.setPiquete(null); // Remove o animal do pasto ao dar baixa
        animal.setObservacoesBaixa(dto.observacoesBaixa());

        if (dto.status() == StatusAnimal.VENDIDO) {
            Parceiro cliente = dto.clienteId() != null
                    ? parceiroRepository.findById(dto.clienteId()).orElse(null)
                    : null;
            animal.setCliente(cliente);
            animal.setValorVenda(dto.valorVenda());
            animal.setPesoSaidaKg(dto.pesoSaidaKg());
            animal.setGtaSaida(dto.gtaSaida());
            animal.setCausaMorte(null);
        } else {
            animal.setCausaMorte(dto.causaMorte());
            animal.setCliente(null);
            animal.setValorVenda(null);
            animal.setPesoSaidaKg(null);
            animal.setGtaSaida(null);
        }

        return new AnimalResponseDTO(animalRepository.save(animal));
    }

    private void copiarDtoParaEntidade(AnimalRequestDTO dto, Animal animal, Fazenda fazenda) {
        animal.setFazenda(fazenda);

        Piquete piquete = dto.piqueteId() != null
                ? piqueteRepository.findById(dto.piqueteId()).orElse(null)
                : null;
        animal.setPiquete(piquete);

        animal.setBrinco(dto.brinco().trim());
        animal.setApelido(dto.apelido() != null ? dto.apelido().trim() : null);
        animal.setRaca(dto.raca().trim());
        animal.setSexo(dto.sexo());
        animal.setDataNascimento(dto.dataNascimento());
        animal.setPesoAtualKg(dto.pesoAtualKg());
        animal.setTipoOrigem(dto.tipoOrigem());

        if (dto.tipoOrigem() == TipoOrigemAnimal.NASCIMENTO) {
            if (dto.maeId() != null && dto.maeId().equals(animal.getId())) {
                throw new IllegalArgumentException("Um animal não pode ser mãe de si mesmo.");
            }
            if (dto.paiId() != null && dto.paiId().equals(animal.getId())) {
                throw new IllegalArgumentException("Um animal não pode ser pai de si mesmo.");
            }
            animal.setMae(dto.maeId() != null ? animalRepository.findById(dto.maeId()).orElse(null) : null);
            animal.setPai(dto.paiId() != null ? animalRepository.findById(dto.paiId()).orElse(null) : null);

            animal.setFornecedor(null);
            animal.setDataCompra(null);
            animal.setValorCompra(null);
            animal.setGtaEntrada(null);
        } else {
            Parceiro fornecedor = dto.fornecedorId() != null
                    ? parceiroRepository.findById(dto.fornecedorId()).orElse(null)
                    : null;
            animal.setFornecedor(fornecedor);
            animal.setDataCompra(dto.dataCompra());
            animal.setValorCompra(dto.valorCompra());
            animal.setGtaEntrada(dto.gtaEntrada());

            animal.setMae(null);
            animal.setPai(null);
        }
    }
}