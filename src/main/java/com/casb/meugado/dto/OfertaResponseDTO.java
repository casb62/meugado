package com.casb.meugado.dto;

import com.casb.meugado.model.Oferta;
import com.casb.meugado.model.enums.StatusOferta;
import com.casb.meugado.model.enums.TipoOferta;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OfertaResponseDTO(
    Long id,
    Long fazendaId,
    String fazendaNome,
    String municipioUf,
    Long usuarioId,
    String anuncianteNome,
    TipoOferta tipoOferta,
    String titulo,
    String descricao,
    String racaCategoria,
    Integer quantidade,
    BigDecimal pesoMedioArrobas,
    BigDecimal valorUnitario,
    String telefoneContato,
    String urlImagem,
    StatusOferta status,
    LocalDateTime criadoEm
) {
    public OfertaResponseDTO(Oferta o) {
        this(
            o.getId(),
            o.getFazenda().getId(),
            o.getFazenda().getNome(),
            o.getFazenda().getMunicipio() + " - " + o.getFazenda().getUf(),
            o.getUsuario().getId(),
            o.getUsuario().getNome(),
            o.getTipoOferta(),
            o.getTitulo(),
            o.getDescricao(),
            o.getRacaCategoria(),
            o.getQuantidade(),
            o.getPesoMedioArrobas(),
            o.getValorUnitario(),
            o.getTelefoneContato(),
            o.getUrlImagem(),
            o.getStatus(),
            o.getCriadoEm()
        );
    }
}
