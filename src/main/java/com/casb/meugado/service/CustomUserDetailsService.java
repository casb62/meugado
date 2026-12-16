package com.casb.meugado.service;

import com.casb.meugado.model.Usuario;
import com.casb.meugado.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import java.util.Collections;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado com o e-mail: " + email));

     // Converte o PerfilUsuario (ex: ADMIN) para uma autoridade do Spring Security (ROLE_ADMIN)
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + usuario.getPerfil().name());

        return User.builder()
                .username(usuario.getEmail())
                .password(usuario.getSenha()) // Retorna o hash BCrypt armazenado no banco
                .disabled(!usuario.getAtivo()) // Bloqueia o login automaticamente se ativo == false
                .authorities(Collections.singletonList(authority))
                .build();
    }
}