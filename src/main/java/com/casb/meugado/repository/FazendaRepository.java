package com.casb.meugado.repository;

import com.casb.meugado.model.Fazenda;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FazendaRepository extends JpaRepository<Fazenda, Long>{
	
	List<Fazenda> findByNomeContainingIgnoreCase(String nome);
    List<Fazenda> findByCpfCnpjProprietario(String cpfCnpjProprietario);
    List<Fazenda> findByUfIgnoreCase(String uf);

}