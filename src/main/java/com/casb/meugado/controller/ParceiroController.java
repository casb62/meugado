package com.casb.meugado.controller;

import com.casb.meugado.dto.ParceiroRequestDTO;
import com.casb.meugado.dto.ParceiroResponseDTO;
import com.casb.meugado.service.ParceiroService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/parceiros")
@CrossOrigin(origins = "*")
public class ParceiroController {

    @Autowired
    private ParceiroService parceiroService;

    @GetMapping
    public ResponseEntity<List<ParceiroResponseDTO>> listar(@RequestParam(required = false) String tipo) {
        if ("CLIENTE".equalsIgnoreCase(tipo)) {
            return ResponseEntity.ok(parceiroService.listarClientes());
        }
        if ("FORNECEDOR".equalsIgnoreCase(tipo)) {
            return ResponseEntity.ok(parceiroService.listarFornecedores());
        }
        return ResponseEntity.ok(parceiroService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ParceiroResponseDTO> buscarPorId(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(parceiroService.buscarPorId(id));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<?> criar(@Valid @RequestBody ParceiroRequestDTO dto) {
        try {
            ParceiroResponseDTO criado = parceiroService.criar(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(criado);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody ParceiroRequestDTO dto) {
        try {
            return ResponseEntity.ok(parceiroService.atualizar(id, dto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        try {
            parceiroService.deletar(id);
            return ResponseEntity.noContent().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
