package com.casb.meugado.controller;

import com.casb.meugado.dto.RelatorioCompletoResponseDTO;
import com.casb.meugado.service.RelatorioService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/relatorios")
@CrossOrigin(origins = "*")
public class RelatorioController {

    @Autowired
    private RelatorioService relatorioService;

    @GetMapping("/completo")
    public ResponseEntity<?> relatorioCompleto(@RequestParam Long fazendaId) {
        try {
            return ResponseEntity.ok(relatorioService.gerarRelatorioCompleto(fazendaId));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
