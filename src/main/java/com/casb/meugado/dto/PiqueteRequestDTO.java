package com.casb.meugado.dto;

import com.casb.meugado.model.enums.StatusPiquete;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record PiqueteRequestDTO(
	
	@NotNull(message = "A fazenda é obrigatória")
    Long fazendaId,

    @NotBlank(message = "O nome do piquete é obrigatório")
    @Size(max = 60, message = "O nome deve ter no máximo 60 caracteres")
    String nome,

    @NotNull(message = "A área em hectares é obrigatória")
    @Positive(message = "A área deve ser maior que zero")
    @Digits(integer = 8, fraction = 2)
    BigDecimal areaHa,

    @Size(max = 60, message = "O tipo de capim deve ter no máximo 60 caracteres")
    String tipoCapim,

    @Positive(message = "A capacidade em UA deve ser maior que zero")
    @Digits(integer = 8, fraction = 2)
    BigDecimal capacidadeUa,

    @NotNull(message = "O status do piquete é obrigatório")
    StatusPiquete status,

    LocalDate dataInicioOcupacao
) {}