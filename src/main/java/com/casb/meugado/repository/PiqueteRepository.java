package com.casb.meugado.repository;

import com.casb.meugado.model.Piquete;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PiqueteRepository extends JpaRepository<Piquete, Long>{
	
	List<Piquete> findByFazendaIdOrderByNomeAsc(Long fazendaId);

    boolean existsByFazendaIdAndNomeIgnoreCase(Long fazendaId, String nome);

    boolean existsByFazendaIdAndNomeIgnoreCaseAndIdNot(Long fazendaId, String nome, Long id);
}