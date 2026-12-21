package com.casb.meugado.dto;

import com.casb.meugado.model.enums.StatusAnimal;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record AnimalBaixaDTO(

    @NotNull(message = "O motivo da baixa (VENDIDO ou MORTO) é obrigatório")
    StatusAnimal status,

    @NotNull(message = "A data da baixa é obrigatória")
    LocalDate dataBaixa,

    // Campos para Venda
    Long clienteId,
    @PositiveOrZero BigDecimal valorVenda,
    @Positive BigDecimal pesoSaidaKg,
    @Size(max = 40) String gtaSaida,

    // Campos para Morte
    @Size(max = 100) String causaMorte,
    String observacoesBaixa
) {}