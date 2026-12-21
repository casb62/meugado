package com.casb.meugado.dto;

import com.casb.meugado.model.enums.SexoAnimal;
import com.casb.meugado.model.enums.TipoOrigemAnimal;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record AnimalRequestDTO(

    @NotNull(message = "A fazenda é obrigatória")
    Long fazendaId,

    Long piqueteId,

    @NotBlank(message = "O número do brinco é obrigatório")
    @Size(max = 30)
    String brinco,

    @Size(max = 60)
    String apelido,

    @NotBlank(message = "A raça é obrigatória")
    @Size(max = 50)
    String raca,

    @NotNull(message = "O sexo é obrigatório")
    SexoAnimal sexo,

    @NotNull(message = "A data de nascimento é obrigatória")
    LocalDate dataNascimento,

    @Positive(message = "O peso atual deve ser maior que zero")
    @Digits(integer = 6, fraction = 2)
    BigDecimal pesoAtualKg,

    @NotNull(message = "A origem (Nascimento ou Compra) é obrigatória")
    TipoOrigemAnimal tipoOrigem,

    // Campos de Nascimento
    Long maeId,
    Long paiId,

    // Campos de Compra
    Long fornecedorId,
    LocalDate dataCompra,
    @PositiveOrZero BigDecimal valorCompra,
    @Size(max = 40) String gtaEntrada
) {}