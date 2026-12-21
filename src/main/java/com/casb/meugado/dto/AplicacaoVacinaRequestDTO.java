package com.casb.meugado.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record AplicacaoVacinaRequestDTO(
    @NotNull(message = "O animal é obrigatório")
    Long animalId,

    @NotNull(message = "A vacina é obrigatória")
    Long vacinaId,

    @NotNull(message = "A data de aplicação é obrigatória")
    LocalDate dataAplicacao,

    @Size(max = 100)
    String veterinarioResponsavel,

    String observacoes
) {}
