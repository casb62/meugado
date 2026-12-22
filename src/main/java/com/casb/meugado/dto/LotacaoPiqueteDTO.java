package com.casb.meugado.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record LotacaoPiqueteDTO(
    Long piqueteId,
    String nome,
    String tipoCapim,
    String status,
    LocalDate dataInicioOcupacao,
    long diasOcupado,
    BigDecimal areaHa,
    BigDecimal capacidadeUa,
    long quantidadeAnimais,
    BigDecimal pesoTotalKg,
    BigDecimal uaAtual,
    BigDecimal taxaLotacaoUaHa,
    BigDecimal percentualOcupacaoCapacidade
) {}
