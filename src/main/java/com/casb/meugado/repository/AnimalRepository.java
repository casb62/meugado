package com.casb.meugado.repository;

import com.casb.meugado.model.Animal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AnimalRepository extends JpaRepository<Animal, Long> {

    List<Animal> findByFazendaIdOrderByBrincoAsc(Long fazendaId);

    boolean existsByFazendaIdAndBrincoIgnoreCase(Long fazendaId, String brinco);

    boolean existsByFazendaIdAndBrincoIgnoreCaseAndIdNot(Long fazendaId, String brinco, Long id);
}