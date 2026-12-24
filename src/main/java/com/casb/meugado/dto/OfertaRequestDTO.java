package com.casb.meugado.dto;

import com.casb.meugado.model.enums.StatusOferta;
import com.casb.meugado.model.enums.TipoOferta;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record OfertaRequestDTO(
    @NotNull(message = "A fazenda é obrigatória")
    Long fazendaId,

    @NotNull(message = "O tipo da oferta é obrigatório")
    TipoOferta tipoOferta,

    @NotBlank(message = "O título do anúncio é obrigatório")
    @Size(max = 120)
    String titulo,

    @NotBlank(message = "A descrição é obrigatória")
    String descricao,

    @Size(max = 60)
    String racaCategoria,

    @NotNull(message = "A quantidade é obrigatória")
    @Positive(message = "A quantidade deve ser maior que zero")
    Integer quantidade,

    @PositiveOrZero
    BigDecimal pesoMedioArrobas,

    @PositiveOrZero
    BigDecimal valorUnitario,

    @NotBlank(message = "O telefone/WhatsApp para contato é obrigatório")
    @Size(max = 20)
    String telefoneContato,

    @Size(max = 255)
    String urlImagem,

    StatusOferta status
) {}
