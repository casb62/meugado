package com.casb.meugado.dto;

import com.casb.meugado.model.enums.PerfilUsuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UsuarioRequestDTO(

	@NotBlank(message = "O nome é obrigatório")
	@Size(max = 100)
	String nome,
	
	@NotBlank(message = "O telefone é obrigatório")
	@Size(max = 13)
	String fone,
	
	@NotBlank(message = "O CPF é obrigatório")
	@Size(max = 14)
	String cpf,
	
	@NotBlank(message = "O e-mail é obrigatório")
	@Email(message = "Formato de e-mail inválido")
	@Size(max = 120)
	String email,
	
	@NotBlank(message = "A senha é obrigatória")
	String senha,
	
	@NotNull(message = "O perfil é obrigatório")
	PerfilUsuario perfil,
	
	@NotNull(message = "O status ativo é obrigatório")
	Boolean ativo
) {}
