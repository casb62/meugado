package com.casb.meugado.dto;

import com.casb.meugado.model.Usuario;
import com.casb.meugado.model.enums.PerfilUsuario;
import java.time.LocalDateTime;

public record UsuarioResponseDTO(

	Long id,
    String nome,
    String fone,
    String cpf,
    String email,
    PerfilUsuario perfil,
    Boolean ativo,
    LocalDateTime criadoEm
) {
    public UsuarioResponseDTO(Usuario usuario) {
        this(
            usuario.getId(),
            usuario.getNome(),
            usuario.getFone(),
            usuario.getCpf(),
            usuario.getEmail(),
            usuario.getPerfil(),
            usuario.getAtivo(),
            usuario.getCriadoEm()
        );
    }
}