package com.casb.meugado.repository;

import com.casb.meugado.model.Parceiro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ParceiroRepository extends JpaRepository<Parceiro, Long> {

    List<Parceiro> findAllByOrderByNomeRazaoSocialAsc();

    List<Parceiro> findByEhClienteTrueOrderByNomeRazaoSocialAsc();

    List<Parceiro> findByEhFornecedorTrueOrderByNomeRazaoSocialAsc();

    boolean existsByCpfCnpj(String cpfCnpj);

    boolean existsByCpfCnpjAndIdNot(String cpfCnpj, Long id);
}
