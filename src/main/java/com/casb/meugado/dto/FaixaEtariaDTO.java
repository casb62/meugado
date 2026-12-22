package com.casb.meugado.dto;

import java.math.BigDecimal;

public record FaixaEtariaDTO(
    String sexo,
    String faixa,
    String observacao,
    long quantidade,
    BigDecimal percentual
) {}
