package com.casb.meugado.service;

import com.casb.meugado.dto.UsuarioRequestDTO;
import com.casb.meugado.dto.UsuarioResponseDTO;
import com.casb.meugado.model.Usuario;
import com.casb.meugado.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UsuarioResponseDTO> listarTodos() {
        return usuarioRepository.findAll()
                .stream()
                .map(UsuarioResponseDTO::new)
                .toList();
    }
    @Transactional(readOnly = true)
    public UsuarioResponseDTO buscarPorId(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado com o ID: " + id));
        return new UsuarioResponseDTO(usuario);
    }

    @Transactional
    public UsuarioResponseDTO criar(UsuarioRequestDTO dto) {
        if (usuarioRepository.existsByEmail(dto.email())) {
            throw new IllegalArgumentException("Já existe um usuário cadastrado com este e-mail.");
        }
        if (usuarioRepository.existsByCpf(dto.cpf())) {
            throw new IllegalArgumentException("Já existe um usuário cadastrado com este CPF.");
        }

        Usuario usuario = new Usuario();
        copiarDtoParaEntidade(dto, usuario);

        Usuario salvo = usuarioRepository.save(usuario);
        return new UsuarioResponseDTO(salvo);
    }
    
    @Transactional
    public UsuarioResponseDTO atualizar(Long id, UsuarioRequestDTO dto) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuário não encontrado com o ID: " + id));

        if (usuarioRepository.existsByEmailAndIdNot(dto.email(), id)) {
            throw new IllegalArgumentException("Já existe outro usuário cadastrado com este e-mail.");
        }
        if (usuarioRepository.existsByCpfAndIdNot(dto.cpf(), id)) {
            throw new IllegalArgumentException("Já existe outro usuário cadastrado com este CPF.");
        }
        
        copiarDtoParaEntidade(dto, usuario);

        Usuario atualizado = usuarioRepository.save(usuario);
        return new UsuarioResponseDTO(atualizado);
    }
    
    @Transactional
    public void deletar(Long id) {
        if (!usuarioRepository.existsById(id)) {
            throw new EntityNotFoundException("Usuário não encontrado com o ID: " + id);
        }
        usuarioRepository.deleteById(id);
    }

    private void copiarDtoParaEntidade(UsuarioRequestDTO dto, Usuario usuario) {
        usuario.setNome(dto.nome());
        usuario.setFone(dto.fone());
        usuario.setCpf(dto.cpf());
        usuario.setEmail(dto.email());
        // Criptografa a senha com BCrypt antes de salvar no PostgreSQL
        usuario.setSenha(passwordEncoder.encode(dto.senha()));
        usuario.setPerfil(dto.perfil());
        usuario.setAtivo(dto.ativo());
    }
}