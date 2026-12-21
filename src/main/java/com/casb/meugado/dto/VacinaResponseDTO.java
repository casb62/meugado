package com.casb.meugado.dto;

import com.casb.meugado.model.Vacina;
import java.time.LocalDate;

public record VacinaResponseDTO(
    Long id,
    Long fazendaId,
    String fazendaNome,
    Long fornecedorId,
    String fornecedorNome,
    String nome,
    String laboratorio,
    String doencaAlvo,
    Boolean obrigatoria,
    String numeroLote,
    LocalDate dataValidade,
    Integer dosesEstoque,
    Integer carenciaAbateDias,
    Integer intervaloReforcoDias
) {
    public VacinaResponseDTO(Vacina v) {
        this(
            v.getId(),
            v.getFazenda().getId(),
            v.getFazenda().getNome(),
            v.getFornecedor() != null ? v.getFornecedor().getId() : null,
            v.getFornecedor() != null ? v.getFornecedor().getNomeRazaoSocial() : null,
            v.getNome(),
            v.getLaboratorio(),
            v.getDoencaAlvo(),
            v.getObrigatoria(),
            v.getNumeroLote(),
            v.getDataValidade(),
            v.getDosesEstoque(),
            v.getCarenciaAbateDias(),
            v.getIntervaloReforcoDias()
        );
    }
}
