package com.casb.meugado.controller;

import com.casb.meugado.dto.AplicacaoVacinaRequestDTO;
import com.casb.meugado.dto.AplicacaoVacinaResponseDTO;
import com.casb.meugado.service.AplicacaoVacinaService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/aplicacoes-vacina")
@CrossOrigin(origins = "*")
public class AplicacaoVacinaController {

    @Autowired
    private AplicacaoVacinaService aplicacaoService;

    @GetMapping
    public ResponseEntity<List<AplicacaoVacinaResponseDTO>> listar(@RequestParam(required = false) Long fazendaId) {
        if (fazendaId != null) {
            return ResponseEntity.ok(aplicacaoService.listarPorFazenda(fazendaId));
        }
        return ResponseEntity.ok(aplicacaoService.listarTodas());
    }

    @PostMapping
    public ResponseEntity<?> registrar(@Valid @RequestBody AplicacaoVacinaRequestDTO dto) {
        try {
            AplicacaoVacinaResponseDTO salva = aplicacaoService.registrar(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(salva);
        } catch (IllegalArgumentException | EntityNotFoundException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
