package com.casb.meugado.controller;

import com.casb.meugado.model.EstatisticaSite;
import com.casb.meugado.repository.EstatisticaSiteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/acessos")
@CrossOrigin(origins = "*")
public class AcessoController {
	
	@Autowired
    private EstatisticaSiteRepository repository;

    // Armazena ID da sessão do navegador -> horário da última atividade
    private final Map<String, Instant> sessoesAtivas = new ConcurrentHashMap<>();

    // Apenas consulta os totais (usado quando a aba já foi contabilizada no sessionStorage)
    @GetMapping
    public ResponseEntity<Map<String, Long>> consultar(@RequestParam(required = false) String sessaoId) {
        registrarAtividadeSessao(sessaoId);
        long total = buscarOuCriarEstatistica().getTotalAcessos();
        long online = contarUsuariosOnline();

        return ResponseEntity.ok(Map.of(
            "totalAcessos", total,
            "usuariosOnline", online
        ));
    }
    
 // Incrementa +1 no banco (usado apenas no primeiro carregamento da sessão)
    @PostMapping("/registrar")
    @Transactional
    public ResponseEntity<Map<String, Long>> registrarAcesso(@RequestParam(required = false) String sessaoId) {
        registrarAtividadeSessao(sessaoId);

        EstatisticaSite stats = buscarOuCriarEstatistica();
        stats.setTotalAcessos(stats.getTotalAcessos() + 1);
        repository.save(stats);

        long online = contarUsuariosOnline();

        return ResponseEntity.ok(Map.of(
            "totalAcessos", stats.getTotalAcessos(),
            "usuariosOnline", online
        ));
    }

    
    private EstatisticaSite buscarOuCriarEstatistica() {
        return repository.findById(1).orElseGet(() -> repository.save(new EstatisticaSite(1, 0L)));
    }

    private void registrarAtividadeSessao(String sessaoId) {
        if (sessaoId != null && !sessaoId.isBlank()) {
            sessoesAtivas.put(sessaoId, Instant.now());
        }
    }
    
    private long contarUsuariosOnline() {
        // Remove sessões inativas há mais de 5 minutos (300 segundos)
        Instant limite = Instant.now().minusSeconds(300);
        sessoesAtivas.entrySet().removeIf(entry -> entry.getValue().isBefore(limite));
        return Math.max(1, sessoesAtivas.size());
    }
}