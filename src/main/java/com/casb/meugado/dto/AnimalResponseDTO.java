package com.casb.meugado.dto;

import com.casb.meugado.model.Animal;
import com.casb.meugado.model.enums.SexoAnimal;
import com.casb.meugado.model.enums.StatusAnimal;
import com.casb.meugado.model.enums.TipoOrigemAnimal;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AnimalResponseDTO(
    Long id,
    Long fazendaId,
    String fazendaNome,
    Long piqueteId,
    String piqueteNome,
    String brinco,
    String apelido,
    String raca,
    SexoAnimal sexo,
    LocalDate dataNascimento,
    BigDecimal pesoAtualKg,
    StatusAnimal status,
    TipoOrigemAnimal tipoOrigem,
    Long maeId,
    String maeBrinco,
    Long paiId,
    String paiBrinco,
    Long fornecedorId,
    String fornecedorNome,
    LocalDate dataCompra,
    BigDecimal valorCompra,
    String gtaEntrada,
    LocalDate dataBaixa,
    Long clienteId,
    String clienteNome,
    BigDecimal valorVenda,
    BigDecimal pesoSaidaKg,
    String gtaSaida,
    String causaMorte,
    String observacoesBaixa
) {
    public AnimalResponseDTO(Animal a) {
        this(
            a.getId(),
            a.getFazenda().getId(),
            a.getFazenda().getNome(),
            a.getPiquete() != null ? a.getPiquete().getId() : null,
            a.getPiquete() != null ? a.getPiquete().getNome() : null,
            a.getBrinco(),
            a.getApelido(),
            a.getRaca(),
            a.getSexo(),
            a.getDataNascimento(),
            a.getPesoAtualKg(),
            a.getStatus(),
            a.getTipoOrigem(),
            a.getMae() != null ? a.getMae().getId() : null,
            a.getMae() != null ? a.getMae().getBrinco() : null,
            a.getPai() != null ? a.getPai().getId() : null,
            a.getPai() != null ? a.getPai().getBrinco() : null,
            a.getFornecedor() != null ? a.getFornecedor().getId() : null,
            a.getFornecedor() != null ? a.getFornecedor().getNomeRazaoSocial() : null,
            a.getDataCompra(),
            a.getValorCompra(),
            a.getGtaEntrada(),
            a.getDataBaixa(),
            a.getCliente() != null ? a.getCliente().getId() : null,
            a.getCliente() != null ? a.getCliente().getNomeRazaoSocial() : null,
            a.getValorVenda(),
            a.getPesoSaidaKg(),
            a.getGtaSaida(),
            a.getCausaMorte(),
            a.getObservacoesBaixa()
        );
    }
}