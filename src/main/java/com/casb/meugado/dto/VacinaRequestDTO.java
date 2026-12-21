package com.casb.meugado.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record VacinaRequestDTO(
    @NotNull(message = "A fazenda é obrigatória")
    Long fazendaId,

    Long fornecedorId,

    @NotBlank(message = "O nome da vacina é obrigatório")
    @Size(max = 100)
    String nome,

    @Size(max = 80)
    String laboratorio,

    @Size(max = 80)
    String doencaAlvo,

    @NotNull
    Boolean obrigatoria,

    @NotBlank(message = "O número do lote é obrigatório")
    @Size(max = 40)
    String numeroLote,

    @NotNull(message = "A data de validade é obrigatória")
    LocalDate dataValidade,

    @NotNull(message = "A quantidade de doses é obrigatória")
    @PositiveOrZero(message = "O estoque não pode ser negativo")
    Integer dosesEstoque,

    @NotNull
    @PositiveOrZero
    Integer carenciaAbateDias,

    @NotNull
    @PositiveOrZero
    Integer intervaloReforcoDias
) {}
