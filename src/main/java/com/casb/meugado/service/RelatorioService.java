package com.casb.meugado.service;

import com.casb.meugado.dto.*;
import com.casb.meugado.model.*;
import com.casb.meugado.model.enums.SexoAnimal;
import com.casb.meugado.model.enums.StatusAnimal;
import com.casb.meugado.model.enums.StatusPiquete;
import com.casb.meugado.repository.*;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Period;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RelatorioService {

	@Autowired
	private FazendaRepository fazendaRepository;

	@Autowired
	private AnimalRepository animalRepository;

	@Autowired
	private PiqueteRepository piqueteRepository;

	@Autowired
	private AplicacaoVacinaRepository aplicacaoRepository;

	@Transactional(readOnly = true)
	public RelatorioCompletoResponseDTO gerarRelatorioCompleto(Long fazendaId) {
		Fazenda fazenda = fazendaRepository.findById(fazendaId)
				.orElseThrow(() -> new EntityNotFoundException("Fazenda não encontrada."));

		List<Animal> todosAnimais = animalRepository.findByFazendaIdOrderByBrincoAsc(fazendaId);
		List<Piquete> piquetes = piqueteRepository.findByFazendaIdOrderByNomeAsc(fazendaId);
		List<AplicacaoVacina> aplicacoes = aplicacaoRepository.findByAnimalFazendaIdOrderByDataAplicacaoDesc(fazendaId);

		LocalDate hoje = LocalDate.now();

		List<Animal> ativos = todosAnimais.stream().filter(a -> a.getStatus() == StatusAnimal.ATIVO).toList();

		List<Animal> baixasEntidades = todosAnimais.stream().filter(a -> a.getStatus() != StatusAnimal.ATIVO).toList();

		// Agrupa filhos por ID da mãe
		Map<Long, List<Animal>> filhosPorMaeId = todosAnimais.stream().filter(a -> a.getMae() != null)
				.collect(Collectors.groupingBy(a -> a.getMae().getId()));

		// 1 e 2: Estratificação e Inventário com idade
		long m0a12 = 0, m13a24 = 0, m25a36 = 0, m37a60 = 0, mMais60 = 0;
		long f0a2 = 0, f3a8 = 0, f9a12 = 0, f13a24 = 0, f25a36 = 0, f37a60 = 0, fMais60 = 0;

		List<AnimalRelatorioDTO> inventarioAtivos = new ArrayList<>();

		for (Animal a : ativos) {
			long dias = Math.max(0, ChronoUnit.DAYS.between(a.getDataNascimento(), hoje));
			String faixa;

			if (a.getSexo() == SexoAnimal.M) {
				if (dias <= 360) {
					m0a12++;
					faixa = "0 a 12 meses";
				} else if (dias <= 720) {
					m13a24++;
					faixa = "13 a 24 meses";
				} else if (dias <= 1080) {
					m25a36++;
					faixa = "25 a 36 meses";
				} else if (dias <= 1800) {
					m37a60++;
					faixa = "37 a 60 meses";
				} else {
					mMais60++;
					faixa = "Acima de 60 meses";
				}
			} else {
				if (dias <= 89) {
					f0a2++;
					faixa = "0 a 2 meses";
				} else if (dias <= 240) {
					f3a8++;
					faixa = "3 a 8 meses (Brucelose)";
				} else if (dias <= 360) {
					f9a12++;
					faixa = "9 a 12 meses";
				} else if (dias <= 720) {
					f13a24++;
					faixa = "13 a 24 meses";
				} else if (dias <= 1080) {
					f25a36++;
					faixa = "25 a 36 meses";
				} else if (dias <= 1800) {
					f37a60++;
					faixa = "37 a 60 meses";
				} else {
					fMais60++;
					faixa = "Acima de 60 meses";
				}
			}

			long qtdCrias = a.getSexo() == SexoAnimal.F
					? filhosPorMaeId.getOrDefault(a.getId(), Collections.emptyList()).size()
					: 0L;

			inventarioAtivos.add(new AnimalRelatorioDTO(a.getId(), a.getBrinco(), a.getApelido(), a.getRaca(),
					a.getSexo().name(), a.getDataNascimento(), dias, formatarIdade(a.getDataNascimento(), hoje), faixa,
					a.getPiquete() != null ? a.getPiquete().getNome() : "Sem piquete", a.getPesoAtualKg(),
					a.getTipoOrigem().name(), a.getMae() != null ? a.getMae().getBrinco() : "-",
					a.getPai() != null ? a.getPai().getBrinco() : "-", qtdCrias));
		}

		long totalAtivos = ativos.size();
		long totalMachos = m0a12 + m13a24 + m25a36 + m37a60 + mMais60;
		long totalFemeas = f0a2 + f3a8 + f9a12 + f13a24 + f25a36 + f37a60 + fMais60;

		List<FaixaEtariaDTO> estratificacao = List.of(
				criarFaixa("Macho", "0 a 12 meses", "Bezerros", m0a12, totalAtivos),
				criarFaixa("Macho", "13 a 24 meses", "Novilhos / Garrotes", m13a24, totalAtivos),
				criarFaixa("Macho", "25 a 36 meses", "Bois magros / Engorda", m25a36, totalAtivos),
				criarFaixa("Macho", "37 a 60 meses", "Bois / Touros jovens", m37a60, totalAtivos),
				criarFaixa("Macho", "Acima de 60 meses", "Touros / Bois erados", mMais60, totalAtivos),
				criarFaixa("Fêmea", "0 a 2 meses", "Bezerras lactentes", f0a2, totalAtivos),
				criarFaixa("Fêmea", "3 a 8 meses", "Em idade para vacinar contra Brucelose", f3a8, totalAtivos),
				criarFaixa("Fêmea", "9 a 12 meses", "Bezerras desmamadas", f9a12, totalAtivos),
				criarFaixa("Fêmea", "13 a 24 meses", "Novilhas", f13a24, totalAtivos),
				criarFaixa("Fêmea", "25 a 36 meses", "Novilhas / Primíparas", f25a36, totalAtivos),
				criarFaixa("Fêmea", "37 a 60 meses", "Vacas em produção", f37a60, totalAtivos),
				criarFaixa("Fêmea", "Acima de 60 meses", "Vacas matrizes", fMais60, totalAtivos));

		// 3: Pesquisa de crias por matriz (todas as fêmeas da fazenda)
		List<MatrizCriasDTO> matrizes = todosAnimais.stream().filter(a -> a.getSexo() == SexoAnimal.F).map(femea -> {
			List<Animal> crias = filhosPorMaeId.getOrDefault(femea.getId(), Collections.emptyList());
			long criasM = crias.stream().filter(c -> c.getSexo() == SexoAnimal.M).count();
			long criasF = crias.stream().filter(c -> c.getSexo() == SexoAnimal.F).count();
			List<String> brincos = crias.stream().map(Animal::getBrinco).toList();

			return new MatrizCriasDTO(femea.getId(), femea.getBrinco(), femea.getApelido(), femea.getRaca(),
					femea.getDataNascimento(), formatarIdade(femea.getDataNascimento(), hoje), femea.getStatus().name(),
					crias.size(), criasM, criasF, brincos);
		}).sorted(Comparator.comparingLong(MatrizCriasDTO::totalCrias).reversed().thenComparing(MatrizCriasDTO::brinco))
				.toList();

		// 4 e 8: Baixas e Financeiro (Compras x Vendas)
		long totalHistorico = todosAnimais.size();
		long totalVendidos = todosAnimais.stream().filter(a -> a.getStatus() == StatusAnimal.VENDIDO).count();
		long totalMortos = todosAnimais.stream().filter(a -> a.getStatus() == StatusAnimal.MORTO).count();

		BigDecimal totalCompras = todosAnimais.stream().map(Animal::getValorCompra).filter(Objects::nonNull)
				.reduce(BigDecimal.ZERO, BigDecimal::add);

		BigDecimal totalVendas = todosAnimais.stream().filter(a -> a.getStatus() == StatusAnimal.VENDIDO)
				.map(Animal::getValorVenda).filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);

		BigDecimal saldoFinanceiro = totalVendas.subtract(totalCompras);

		List<AnimalResponseDTO> baixasDTO = baixasEntidades.stream().map(AnimalResponseDTO::new).toList();

		// 5 e 7: Histórico Sanitário e Carência de Abate (apenas animais ATIVOS com
		// carência > 0)
		List<AplicacaoVacinaResponseDTO> historicoSanitario = aplicacoes.stream().map(AplicacaoVacinaResponseDTO::new)
				.toList();

		List<CarenciaAbateDTO> carenciasAbate = aplicacoes.stream()
				.filter(ap -> ap.getAnimal().getStatus() == StatusAnimal.ATIVO)
				.filter(ap -> ap.getVacina().getCarenciaAbateDias() != null
						&& ap.getVacina().getCarenciaAbateDias() > 0)
				.map(ap -> {
					int carencia = ap.getVacina().getCarenciaAbateDias();
					LocalDate dataLiberacao = ap.getDataAplicacao().plusDays(carencia);
					long diasRestantes = ChronoUnit.DAYS.between(hoje, dataLiberacao);
					boolean bloqueado = diasRestantes > 0;

					return new CarenciaAbateDTO(ap.getAnimal().getId(), ap.getAnimal().getBrinco(),
							ap.getAnimal().getApelido(), ap.getVacina().getNome(), ap.getVacina().getNumeroLote(),
							ap.getDataAplicacao(), carencia, dataLiberacao, Math.max(0, diasRestantes), bloqueado);
				}).sorted(Comparator.comparing(CarenciaAbateDTO::bloqueado).reversed()
						.thenComparing(CarenciaAbateDTO::dataLiberacaoAbate))
				.toList();

		// 6 e 9: Ocupação de Pastos e Lotação por Piquete (1 UA = 450 kg; sem peso
		// estima 300 kg)
		Map<Long, List<Animal>> animaisPorPiquete = ativos.stream().filter(a -> a.getPiquete() != null)
				.collect(Collectors.groupingBy(a -> a.getPiquete().getId()));

		List<LotacaoPiqueteDTO> lotacaoPiquetes = new ArrayList<>();
		BigDecimal areaTotalPiquetes = BigDecimal.ZERO;
		BigDecimal uaTotalFazenda = BigDecimal.ZERO;

		for (Piquete p : piquetes) {
			List<Animal> animaisNoPasto = animaisPorPiquete.getOrDefault(p.getId(), Collections.emptyList());

			BigDecimal pesoPasto = animaisNoPasto.stream()
					.map(a -> a.getPesoAtualKg() != null ? a.getPesoAtualKg() : BigDecimal.valueOf(300))
					.reduce(BigDecimal.ZERO, BigDecimal::add);

			BigDecimal uaPasto = pesoPasto.divide(BigDecimal.valueOf(450), 2, RoundingMode.HALF_UP);
			BigDecimal taxaUaHa = p.getAreaHa().compareTo(BigDecimal.ZERO) > 0
					? uaPasto.divide(p.getAreaHa(), 2, RoundingMode.HALF_UP)
					: BigDecimal.ZERO;

			BigDecimal percCapacidade = (p.getCapacidadeUa() != null
					&& p.getCapacidadeUa().compareTo(BigDecimal.ZERO) > 0)
							? uaPasto.multiply(BigDecimal.valueOf(100)).divide(p.getCapacidadeUa(), 1,
									RoundingMode.HALF_UP)
							: null;

			long diasOcupado = (p.getStatus() == StatusPiquete.EM_USO && p.getDataInicioOcupacao() != null)
					? Math.max(0, ChronoUnit.DAYS.between(p.getDataInicioOcupacao(), hoje))
					: 0;

			areaTotalPiquetes = areaTotalPiquetes.add(p.getAreaHa());

			lotacaoPiquetes.add(new LotacaoPiqueteDTO(p.getId(), p.getNome(), p.getTipoCapim(), p.getStatus().name(),
					p.getDataInicioOcupacao(), diasOcupado, p.getAreaHa(), p.getCapacidadeUa(), animaisNoPasto.size(),
					pesoPasto, uaPasto, taxaUaHa, percCapacidade));
		}

		// Calcula UA total de todos os ativos (incluindo os sem piquete definido)
		BigDecimal pesoTotalRebanho = ativos.stream()
				.map(a -> a.getPesoAtualKg() != null ? a.getPesoAtualKg() : BigDecimal.valueOf(300))
				.reduce(BigDecimal.ZERO, BigDecimal::add);
		uaTotalFazenda = pesoTotalRebanho.divide(BigDecimal.valueOf(450), 2, RoundingMode.HALF_UP);
		BigDecimal areaBaseLotacao = areaTotalPiquetes.compareTo(BigDecimal.ZERO) > 0 ? areaTotalPiquetes
				: fazenda.getAreaTotalHa();
		BigDecimal taxaLotacaoGeral = areaBaseLotacao.compareTo(BigDecimal.ZERO) > 0
				? uaTotalFazenda.divide(areaBaseLotacao, 2, RoundingMode.HALF_UP)
				: BigDecimal.ZERO;
		return new RelatorioCompletoResponseDTO(totalAtivos, totalMachos, totalFemeas,
				calcularPercentual(totalMachos, totalAtivos), calcularPercentual(totalFemeas, totalAtivos),
				totalVendidos, calcularPercentual(totalVendidos, totalHistorico), totalMortos,
				calcularPercentual(totalMortos, totalHistorico), totalCompras, totalVendas, saldoFinanceiro,
				estratificacao, inventarioAtivos, matrizes, baixasDTO, historicoSanitario, carenciasAbate,
				fazenda.getAreaTotalHa(), areaTotalPiquetes, uaTotalFazenda, taxaLotacaoGeral, lotacaoPiquetes);
	}

	private FaixaEtariaDTO criarFaixa(String sexo, String faixa, String obs, long qtd, long total) {
		return new FaixaEtariaDTO(sexo, faixa, obs, qtd, calcularPercentual(qtd, total));
	}

	private BigDecimal calcularPercentual(long parte, long total) {
		if (total == 0)
			return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
		return BigDecimal.valueOf(parte * 100.0).divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP);
	}

	private String formatarIdade(LocalDate nascimento, LocalDate hoje) {
		Period p = Period.between(nascimento, hoje);
		int mesesTotais = p.getYears() * 12 + p.getMonths();
		if (mesesTotais == 0) {
			return p.getDays() + (p.getDays() == 1 ? " dia" : " dias");
		}
		return mesesTotais + (mesesTotais == 1 ? " mês" : " meses")
				+ (p.getDays() > 0 ? " e " + p.getDays() + " d" : "");
	}
}