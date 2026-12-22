package com.casb.meugado.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AnimalRelatorioDTO(
    Long id,
    String brinco,
    String apelido,
    String raca,
    String sexo,
    LocalDate dataNascimento,
    long idadeDias,
    String idadeFormatada,
    String faixaEtaria,
    String piqueteNome,
    BigDecimal pesoAtualKg,
    String tipoOrigem,
    String maeBrinco,
    String paiBrinco,
    long numeroCrias
) {}
