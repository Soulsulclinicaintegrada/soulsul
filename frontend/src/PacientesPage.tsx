import { ArrowDown, ArrowUp, ArrowUpDown, CalendarDays, ChevronDown, FileText, IdCard, Mail, MoreVertical, Pencil, Phone, Plus, Printer, Search, Wallet, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Ban } from "lucide-react";
import {
  adicionarPacienteAvaliacaoCrmApi,
  atualizarCrmApi,
  atualizarCrmResgateApi,
  marcarPacienteCanceladoCrmApi,
  marcarPacienteFinalizadoCrmApi,
  removerPacienteCanceladoCrmApi,
  reativarPacienteCrmApi,
  alterarStatusOrcamentoPacienteApi,
  buscarCepApi,
  baixarRecebivelPacienteApi,
  detalharOrcamentoPacienteApi,
  prepararDistratoPacienteApi,
  criarDistratoPacienteApi,
  criarOrcamentoPacienteApi,
  excluirOrcamentoPacienteApi,
  criarPacienteApi,
  enviarFotoPacienteApi,
  fichaPacienteApi,
  gerarRecebimentoBoletosPacienteApi,
  listarPacientesApi,
  listarProcedimentosApi,
  listarPlanoTratamentoApi,
  adicionarProcedimentoPlanoApi,
  adicionarPassoPlanoApi,
  atualizarProcedimentoPlanoApi,
  atualizarPassoPlanoApi,
  excluirPassoPlanoApi,
  listarOrdensServicoPacienteApi,
  criarOrdemServicoPacienteApi,
  buscarProximoProntuarioApi,
  odontogramaPacienteApi,
  atualizarRecebivelPacienteApi,
  urlDocumentoPaciente,
  urlReciboPaciente,
  urlExamePaciente,
  urlFotoPaciente,
  urlDocumentoDistratoApi,
  type OrcamentoPacientePayload,
  type ParcelaPagamentoApi,
  type RecebivelAtualizacaoPayload,
  type RecebivelResumoApi,
  atualizarOrcamentoPacienteApi,
  type ArquivoPacienteItemApi,
  type FichaPacienteApi,
  type CrmResgateHistoricoItemApi,
  type OrcamentoHistoricoItemApi,
  type PacienteApiPayload,
  type PacienteDetalheApi,
  type PacienteResumoApi,
  type ProcedimentoResumoApi,
  type PlanoTratamentoProcedimentoApi,
  type PlanoTratamentoPassoApi,
  type OrdemServicoResumoApi,
  type DistratoPreparacaoApi,
  atualizarPacienteApi,
  atualizarSuspensaoTratamentoPacienteApi
} from "./pacientesApi";
import { adicionarMinutos, salvarAgendamentoAgenda } from "./agendaApi";
import { carregarUsuarioSessao, type UsuarioSessao } from "./auth";
import { Odontograma } from "./Odontograma";
import logoSoulSul from "./assets/logo-soul-sul.png";

type PacientesPageProps = {
  busca: string;
  onLimparBusca?: () => void;
  onNavegacaoConsumida?: (chave: number) => void;
  pacientesAbas?: Record<string, string>;
  usuarioLogado?: UsuarioSessao | null;
  navegacao?: {
    pacienteId?: number;
    abaPrincipal?: "Cadastro" | "Financeiro" | "Agendamentos" | "Ordem de serviço";
    abaClinica?: string;
    abrirOrcamento?: boolean;
    abrirNovoPaciente?: boolean;
    chave: number;
  } | null;
};

type PacienteForm = {
  nome: string;
  apelido: string;
  sexo: string;
  prontuario: string;
  cpf: string;
  rg: string;
  dataNascimento: string;
  telefone: string;
  email: string;
  cep: string;
  endereco: string;
  complemento: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  estadoCivil: string;
  profissao: string;
  origem: string;
  observacoes: string;
  menorIdade: boolean;
  responsavel: string;
  cpfResponsavel: string;
};

type AgendamentoAvaliacaoForm = {
  data: string;
  hora: string;
};

type AbaPrincipal = "Cadastro" | "Financeiro" | "Agendamentos" | "Clínico" | "Documentos" | "Comercial" | "Ordem de serviço";
type AbaClinica = "Plano e ficha clínica" | "Odontograma";
type AbaDocumentos = "Documentos" | "Exames" | "Recibos";
type CadastroSecao = "dados" | "contato" | "complementares";
type AbaFicha = {
  label: string;
  principal: AbaPrincipal;
  clinica?: AbaClinica;
  documentos?: AbaDocumentos;
};

type ModoComercial = "lista" | "contrato";

type DistratoItemDraft = {
  id: number;
  procedimento: string;
  regiao: string;
  valor: number;
  valorOriginal: number;
  situacao: "" | "INTEGRAL" | "PARCIAL" | "NAO_FEITO";
  percentual: string;
};

type DistratoDraft = {
  distratoId?: number | null;
  contratoId: number;
  multaDispensada: "" | "SIM" | "NAO";
  quitacaoSemSaldo: boolean;
  valorContrato: number;
  valorPago: string;
  dataDistrato: string;
  quantidadeParcelas: string;
  valorParcela: string;
  diaVencimento: string;
  formaPagamento: string;
  chavePix: string;
  dataInicioPagamentos: string;
  pacienteNome: string;
  sexo: string;
  dataNascimento: string;
  cpf: string;
  enderecoCompleto: string;
  menorIdade: boolean;
  responsavel: string;
  cpfResponsavel: string;
  itens: DistratoItemDraft[];
};

const OPCOES_SEXO = ["Feminino", "Masculino"] as const;
const ABAS_PRINCIPAIS: Array<{ key: AbaPrincipal; label: string }> = [
  { key: "Cadastro", label: "Cadastro" },
  { key: "Financeiro", label: "Financeiro" },
  { key: "Agendamentos", label: "Agenda" },
  { key: "Clínico", label: "Clínico" },
  { key: "Documentos", label: "Documentos" },
  { key: "Ordem de serviço", label: "Ordem de serviço" },
  { key: "Comercial", label: "Comercial" }
];
const ABAS_FICHA: AbaFicha[] = [
  { label: "Cadastro", principal: "Cadastro" as AbaPrincipal },
  { label: "Orçamentos", principal: "Comercial" as AbaPrincipal },
  { label: "Financeiro", principal: "Financeiro" as AbaPrincipal },
  { label: "Documentos", principal: "Documentos" as AbaPrincipal, documentos: "Documentos" as AbaDocumentos },
  { label: "Documentos", principal: "Documentos" as AbaPrincipal, documentos: "Exames" as AbaDocumentos },
  { label: "Documentos", principal: "Documentos" as AbaPrincipal, documentos: "Recibos" as AbaDocumentos },
  { label: "Ordem de serviço", principal: "Ordem de serviço" as AbaPrincipal },
  { label: "Plano e Ficha Clínica", principal: "Clínico" as AbaPrincipal, clinica: "Plano e ficha clínica" as AbaClinica },
  { label: "Odontograma", principal: "Clínico" as AbaPrincipal, clinica: "Odontograma" as AbaClinica },
  { label: "Agendamentos", principal: "Agendamentos" as AbaPrincipal }
] as const;

const MAPA_PERMISSAO_ABAS_PACIENTE: Record<string, string> = {
  Cadastro: "Cadastro",
  Orçamentos: "Orcamentos",
  Financeiro: "Financeiro",
  Documentos: "Documentos",
  "Ordem de serviço": "Documentos",
  "Plano e Ficha Clínica": "Plano e Ficha Clinica",
  Odontograma: "Odontograma",
  Agendamentos: "Agendamentos"
};

function nivelPermissao(valor?: string) {
  const texto = String(valor || "").toLowerCase();
  if (texto === "edicao") return 2;
  if (texto === "visualizacao") return 1;
  return 0;
}
const SECOES_CADASTRO = [
  { key: "dados" as CadastroSecao, label: "Dados Cadastrais" },
  { key: "contato" as CadastroSecao, label: "Contato" },
  { key: "complementares" as CadastroSecao, label: "Dados Complementares" }
] as const;
const MESES_ABREV = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
const OPCOES_ESTADO_CIVIL = ["", "Solteiro(a)", "Casado(a)", "Divorciado(a)", "Viúvo(a)", "União estável"] as const;

const CLINICAS_ORCAMENTO = ["Soul Sul Clinica Integrada"];
const CRIADORES_ORCAMENTO = ["Avaliacao", "Juliana", "Recepcao"];
const TABELAS_ORCAMENTO = ["Soul Sul Clinica"];
const DENTICOES = ["Permanente", "Decidua"] as const;
const DENTICOES_CLINICAS = ["Todas", ...DENTICOES] as const;
const PROFISSIONAIS_ORCAMENTO = ["Avaliacao", "Dra. Gabriela", "Dr. Caio", "Dra. Ester", "Dr. Ayrton"];
const FILEIRA_SUPERIOR_PERMANENTE = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const FILEIRA_INFERIOR_PERMANENTE = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
const FILEIRA_SUPERIOR_DECIDUA = [55, 54, 53, 52, 51, 61, 62, 63, 64, 65];
const FILEIRA_INFERIOR_DECIDUA = [85, 84, 83, 82, 81, 71, 72, 73, 74, 75];
const OPCOES_ARCADA = ["Arcadas Superior e Inferior", "Arcada Superior", "Arcada Inferior"] as const;
const FACES_PADRAO = ["V", "D", "M", "C", "P", "I"] as const;
const FORMAS_PAGAMENTO: Array<{ value: FormaPagamentoOpcao; label: string }> = [
  { value: "A_DEFINIR", label: "A definir" },
  { value: "PERMUTA", label: "Permuta" },
  { value: "PIX", label: "Pix" },
  { value: "BOLETO", label: "Boleto" },
  { value: "CARTAO_CREDITO", label: "Cartao de Credito" },
  { value: "CARTAO_DEBITO", label: "Cartao de Debito" },
  { value: "DINHEIRO", label: "Dinheiro" }
];
const FORMAS_A_VISTA = new Set<FormaPagamentoOpcao>(["PIX", "CARTAO_DEBITO", "DINHEIRO", "PERMUTA"]);
const MAX_PARCELAS_CARTAO_CREDITO = 18;
const STATUS_RESGATE_ORCAMENTO = ["Em tratativa", "Ligar novamente", "Desistente", "Convertido"] as const;

type ProcedimentoCatalogo = {
  id: number;
  nome: string;
  valor: number;
  categoria: string;
  duracaoPadraoMinutos?: number;
  ativo?: boolean;
  etapasPadrao?: string[];
  materiaisPadrao?: string[];
};

type ProcedimentoOrdemServicoOpcao = {
  value: string;
  id: number | null;
  nome: string;
  etapasPadrao: string[];
};

type OrdemServicoForm = {
  procedimentoId: string;
  procedimentoNomeManual: string;
  cor: string;
  escala: string;
  elementoArcada: string;
  cargaImediata: boolean;
  retornoSolicitado: string;
  observacao: string;
  etapas: Array<{ id: number; etapa: string; descricaoOutro: string }>;
};

type RegiaoOrcamento = {
  id: number;
  nome: string;
  dente?: number | null;
  valor: number;
  ativo: boolean;
  faces: string[];
};

type ProcedimentoOrcamento = {
  id: number;
  nome: string;
  profissional: string;
  denticao: string;
  tabela: string;
  clinica: string;
  criadoPor: string;
  regioes: RegiaoOrcamento[];
  expandido: boolean;
};

type OrcamentoDraft = {
  clinica: string;
  criadoPor: string;
  data: string;
  dataRetornoCrm: string;
  observacoes: string;
  tabela: string;
  termoProcedimento: string;
  profissional: string;
  regiaoInput: string;
  regioesSelecionadas: string[];
  denticao: string;
  valorUnitario: string;
  nfSolicitada: "" | "SIM" | "NAO";
};

type FormaPagamentoOpcao = "A_DEFINIR" | "PIX" | "BOLETO" | "CARTAO_CREDITO" | "CARTAO_DEBITO" | "DINHEIRO" | "PERMUTA";

type ParcelaPagamento = {
  indice: number;
  descricao: string;
  data: string;
  forma: FormaPagamentoOpcao;
  valor: number;
  parcelasCartao: number;
};

type PlanoPagamento = {
  entrada: boolean;
  parcelas: number;
  linhas: ParcelaPagamento[];
};

type DescontoOrcamento = {
  percentual: string;
  valor: string;
  contratado: string;
  validade: string;
};

type RecebivelForm = {
  id: number;
  vencimento: string;
  valor: string;
  formaPagamento: string;
  status: string;
  dataPagamento: string;
  observacao: string;
};

type RecebivelModalModo = "edicao" | "baixa";

type ResumoFinanceiroCards = {
  total: string;
  emAberto: string;
  atrasado: string;
  pagos: string;
};

const STATUS_RECEBIVEIS_MODAL = ["Aberto", "A vencer", "Atrasado", "Pago", "Suspenso", "Cancelado"] as const;
const STATUS_RECEBIVEIS_PACIENTE_VISIVEIS = ["Aberto", "A vencer", "Atrasado", "Pago"] as const;

const FORM_INICIAL: PacienteForm = {
  nome: "",
  apelido: "",
  sexo: "",
  prontuario: "",
  cpf: "",
  rg: "",
  dataNascimento: "",
  telefone: "",
  email: "",
  cep: "",
  endereco: "",
  complemento: "",
  numero: "",
  bairro: "",
  cidade: "",
  estado: "",
  estadoCivil: "",
  profissao: "",
  origem: "",
  observacoes: "",
  menorIdade: false,
  responsavel: "",
  cpfResponsavel: ""
};

function AGENDAMENTO_AVALIACAO_INICIAL(): AgendamentoAvaliacaoForm {
  return {
    data: dataHojeIso(),
    hora: "09:00"
  };
}

const ORCAMENTO_INICIAL = (dataAtual: string): OrcamentoDraft => ({
  clinica: CLINICAS_ORCAMENTO[0],
  criadoPor: CRIADORES_ORCAMENTO[0],
  data: dataAtual,
  dataRetornoCrm: dataAtual,
  observacoes: "",
  tabela: TABELAS_ORCAMENTO[0],
  termoProcedimento: "",
  profissional: PROFISSIONAIS_ORCAMENTO[0],
  regiaoInput: "",
  regioesSelecionadas: [],
  denticao: DENTICOES[0],
  valorUnitario: "",
  nfSolicitada: ""
});

const DESCONTO_INICIAL: DescontoOrcamento = {
  percentual: "",
  valor: "",
  contratado: "",
  validade: ""
};

const ORDEM_SERVICO_INICIAL: OrdemServicoForm = {
  procedimentoId: "",
  procedimentoNomeManual: "",
  cor: "",
  escala: "",
  elementoArcada: "",
  cargaImediata: false,
  retornoSolicitado: "",
  observacao: "",
  etapas: [{ id: 1, etapa: "", descricaoOutro: "" }]
};

const MAX_PARCELAS_CONTRATO = 60;

function normalizarTextoComparacao(valor: string) {
  return (valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function arredondarCentavos(valor: number) {
  return Math.round((Number.isFinite(valor) ? valor : 0) * 100);
}

function distribuirTotalParcelas(valorTotal: number, quantidade: number) {
  const partes = Math.max(1, quantidade);
  const totalCentavos = arredondarCentavos(valorTotal);
  const base = Math.floor(totalCentavos / partes);
  const resto = totalCentavos - base * partes;
  return Array.from({ length: partes }, (_, indice) => (base + (indice < resto ? 1 : 0)) / 100);
}

function adicionarMesesData(dataIso: string, quantidadeMeses: number) {
  const base = dataIso || dataHojeIso();
  const [anoTexto, mesTexto, diaTexto] = base.split("-");
  const ano = Number(anoTexto);
  const mes = Number(mesTexto);
  const dia = Number(diaTexto);
  if (!ano || !mes || !dia) return base;
  const mesDestinoBase = mes - 1 + quantidadeMeses;
  const anoFinal = ano + Math.floor(mesDestinoBase / 12);
  const mesNormalizado = ((mesDestinoBase % 12) + 12) % 12;
  const ultimoDiaMes = new Date(anoFinal, mesNormalizado + 1, 0).getDate();
  const diaFinalNumero = Math.min(dia, ultimoDiaMes);
  const mesFinal = `${mesNormalizado + 1}`.padStart(2, "0");
  const diaFinal = `${diaFinalNumero}`.padStart(2, "0");
  return `${anoFinal}-${mesFinal}-${diaFinal}`;
}

function dataParcelaPagamento(dataBase: string, indice: number, entrada: boolean, forma: FormaPagamentoOpcao) {
  if (forma !== "BOLETO") return dataBase || dataHojeIso();
  const deslocamento = entrada ? Math.max(0, indice - 1) : indice;
  return adicionarMesesData(dataBase || dataHojeIso(), deslocamento);
}

function resumoFormaPagamento(plano: PlanoPagamento) {
  const linhasAtivas = plano.linhas.filter((linha) => Number(linha.valor || 0) > 0);
  if (!linhasAtivas.length) return "A Definir";
  const entrada = linhasAtivas.find((linha) => linha.descricao.trim().toLowerCase() === "entrada");
  const posteriores = linhasAtivas.filter((linha) => linha.descricao.trim().toLowerCase() !== "entrada");
  if (entrada && posteriores.length) {
    const formaEntrada = FORMAS_PAGAMENTO.find((item) => item.value === entrada.forma)?.label || entrada.forma;
    const formasPosteriores = [...new Set(posteriores.map((linha) => linha.forma))];
    if (formasPosteriores.length === 1) {
      const formaPosterior = FORMAS_PAGAMENTO.find((item) => item.value === formasPosteriores[0])?.label || formasPosteriores[0];
      const sufixoPosterior = formasPosteriores[0] === "CARTAO_CREDITO"
        ? ` ${Math.max(1, posteriores[0].parcelasCartao || 1)}x`
        : posteriores.length > 1 && formasPosteriores[0] === "BOLETO"
          ? ` ${posteriores.length}x`
          : "";
      return `Entrada ${formaEntrada} + ${formaPosterior}${sufixoPosterior}`;
    }
  }
  const formasAtivas = [...new Set(linhasAtivas.map((linha) => linha.forma))];
  if (formasAtivas.length === 1) {
    const unica = formasAtivas[0];
    const primeira = linhasAtivas[0];
    const label = FORMAS_PAGAMENTO.find((item) => item.value === unica)?.label || "A Definir";
    if (unica === "CARTAO_CREDITO") {
      return `${label} ${Math.max(1, primeira?.parcelasCartao || 1)}x`;
    }
    if (linhasAtivas.length > 1 && unica === "BOLETO") {
      return `${label} ${linhasAtivas.length}x`;
    }
    return label;
  }
  if (entrada && posteriores.length === 1) {
    const formaEntrada = FORMAS_PAGAMENTO.find((item) => item.value === entrada.forma)?.label || entrada.forma;
    const formaPosterior = FORMAS_PAGAMENTO.find((item) => item.value === posteriores[0].forma)?.label || posteriores[0].forma;
    const sufixoPosterior = posteriores[0].forma === "CARTAO_CREDITO"
      ? ` ${Math.max(1, posteriores[0].parcelasCartao || 1)}x`
      : posteriores.length > 1 && posteriores[0].forma === "BOLETO"
        ? ` ${posteriores.length}x`
        : "";
    return `Entrada ${formaEntrada} + ${formaPosterior}${sufixoPosterior}`;
  }
  return "Pagamento misto";
}

function normalizarPlanoPagamento(
  plano: PlanoPagamento | null | undefined,
  valorTotal: number,
  dataBase: string
): PlanoPagamento {
  const entrada = Boolean(plano?.entrada);
  const parcelas = Math.min(MAX_PARCELAS_CONTRATO, Math.max(1, plano?.parcelas || 1));
  const totalLinhas = parcelas + (entrada ? 1 : 0);
  const valoresIniciais = distribuirTotalParcelas(valorTotal, totalLinhas);

  const linhas = Array.from({ length: totalLinhas }, (_, indice) => {
    const linhaAnterior = plano?.linhas[indice];
    const descricao = entrada && indice === 0 ? "Entrada" : String(entrada ? indice : indice + 1);
    const forma = linhaAnterior?.forma || "PIX";
    const parcelasCartao = Math.max(1, linhaAnterior?.parcelasCartao || 1);
    const valor = linhaAnterior && Number.isFinite(linhaAnterior.valor)
      ? linhaAnterior.valor
      : (valoresIniciais[indice] || 0);
    const dataLinha = String(linhaAnterior?.data || "").trim() || dataParcelaPagamento(dataBase, indice, entrada, forma);
    return {
      indice,
      descricao,
      forma,
      parcelasCartao,
      data: dataLinha,
      valor
    };
  });

  const totalAtual = linhas.reduce((total, linha) => total + (Number.isFinite(linha.valor) ? linha.valor : 0), 0);
  const diferencaCentavos = arredondarCentavos(valorTotal) - arredondarCentavos(totalAtual);
  if (linhas.length && diferencaCentavos !== 0) {
    const ultimoIndice = linhas.length - 1;
    const novoValorUltima = Math.round((linhas[ultimoIndice].valor + diferencaCentavos / 100) * 100) / 100;
    if (novoValorUltima >= 0) {
      linhas[ultimoIndice] = { ...linhas[ultimoIndice], valor: novoValorUltima };
    } else {
      const valoresRecalculados = distribuirTotalParcelas(valorTotal, linhas.length);
      linhas.forEach((linha, indice) => {
        linhas[indice] = { ...linha, valor: valoresRecalculados[indice] || 0 };
      });
    }
  }

  return { entrada, parcelas, linhas };
}

function planoPagamentoParaApi(plano: PlanoPagamento): ParcelaPagamentoApi[] {
  return plano.linhas.map((linha) => ({
    indice: linha.indice,
    descricao: linha.descricao,
    data: linha.data,
    forma: linha.forma,
    valor: linha.valor,
    parcelas_cartao: linha.parcelasCartao
  }));
}

function planoPagamentoDaApi(
  parcelasApi: ParcelaPagamentoApi[] | undefined,
  entrada: boolean | undefined,
  parcelas: number | undefined,
  valorTotal: number,
  dataBase: string
): PlanoPagamento {
  const base: PlanoPagamento = {
    entrada: Boolean(entrada),
    parcelas: Math.max(1, parcelas || 1),
    linhas: (parcelasApi || []).map((linha) => ({
      indice: linha.indice || 0,
      descricao: linha.descricao || "",
      data: linha.data || dataBase,
      forma: (linha.forma as FormaPagamentoOpcao) || "PIX",
      valor: Number(linha.valor || 0),
      parcelasCartao: Math.max(1, linha.parcelas_cartao || 1)
    }))
  };
  if (base.linhas.length) {
    return base;
  }
  return normalizarPlanoPagamento(base, valorTotal, dataBase);
}

function recalcularPlanoPagamentoAPartir(
  plano: PlanoPagamento,
  valorTotal: number,
  dataBase: string,
  indiceBase: number
) {
  const linhas = [...plano.linhas];
  if (!linhas.length) return normalizarPlanoPagamento(plano, valorTotal, dataBase);

  const indiceSeguro = Math.min(Math.max(indiceBase, 0), linhas.length - 1);
  const somaAteBase = linhas
    .slice(0, indiceSeguro + 1)
    .reduce((total, linha) => total + (Number.isFinite(linha.valor) ? linha.valor : 0), 0);
  const restantes = linhas.length - indiceSeguro - 1;
  const saldoRestante = Math.max(0, Math.round((valorTotal - somaAteBase) * 100) / 100);
  const distribuicao = distribuirTotalParcelas(saldoRestante, Math.max(restantes, 1));
  const linhaBase = linhas[indiceSeguro];
  const dataBaseLinha = linhaBase.data || dataBase || dataHojeIso();

  return {
    ...plano,
    linhas: linhas.map((linha, indice) => {
      if (indice <= indiceSeguro) return linha;
      return {
        ...linha,
        data: adicionarMesesData(dataBaseLinha, indice - indiceSeguro),
        forma: linhaBase.forma,
        parcelasCartao: linhaBase.forma === "CARTAO_CREDITO" ? linhaBase.parcelasCartao : 1,
        valor: distribuicao[indice - indiceSeguro - 1] || 0
      };
    })
  };
}

function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}

function resumoFinanceiroIndicador(indicador?: string) {
  const texto = (indicador || "").toLowerCase();
  if (texto.includes("atras")) return "atrasado";
  if (texto.includes("pend")) return "atencao";
  return "ok";
}

function mapPacienteParaForm(paciente?: PacienteDetalheApi | null): PacienteForm {
  if (!paciente) return FORM_INICIAL;
  return {
    nome: paciente.nome || "",
    apelido: paciente.apelido || "",
    sexo: paciente.sexo || "",
    prontuario: paciente.prontuario || "",
    cpf: formatarCpfInput(paciente.cpf || ""),
    rg: formatarRgInput(paciente.rg || ""),
    dataNascimento: formatarDataNascimentoInput(paciente.dataNascimento || ""),
    telefone: paciente.telefone || "",
    email: paciente.email || "",
    cep: paciente.cep || "",
    endereco: paciente.endereco || "",
    complemento: paciente.complemento || "",
    numero: paciente.numero || "",
    bairro: paciente.bairro || "",
    cidade: paciente.cidade || "",
    estado: paciente.estado || "",
    estadoCivil: paciente.estadoCivil || "",
    profissao: paciente.profissao || "",
    origem: paciente.origem || "",
    observacoes: paciente.observacoes || "",
    menorIdade: Boolean(paciente.menorIdade),
    responsavel: paciente.responsavel || "",
    cpfResponsavel: formatarCpfInput(paciente.cpfResponsavel || "")
  };
}

function mapPacienteDetalheParaResumo(paciente: PacienteDetalheApi): PacienteResumoApi {
  return {
    id: paciente.id,
    nome: paciente.nome || "",
    apelido: paciente.apelido || "",
    prontuario: paciente.prontuario || "",
    cpf: paciente.cpf || "",
    telefone: paciente.telefone || "",
    email: paciente.email || "",
    dataNascimento: paciente.dataNascimento || "",
    fotoUrl: paciente.fotoUrl || "",
    tratamentoSuspenso: Boolean(paciente.tratamentoSuspenso)
  };
}

function mapFormParaPayload(form: PacienteForm): PacienteApiPayload {
  return {
    nome: form.nome.trim(),
    apelido: form.apelido.trim(),
    sexo: form.sexo.trim(),
    prontuario: form.prontuario.trim() || null,
    cpf: form.cpf.trim(),
    rg: form.rg.trim(),
    data_nascimento: form.dataNascimento.trim(),
    telefone: form.telefone.trim(),
    email: form.email.trim(),
    cep: form.cep.trim(),
    endereco: form.endereco.trim(),
    complemento: form.complemento.trim(),
    numero: form.numero.trim(),
    bairro: form.bairro.trim(),
    cidade: form.cidade.trim(),
    estado: form.estado.trim(),
    estado_civil: form.estadoCivil.trim(),
    profissao: form.profissao.trim(),
    origem: form.origem.trim(),
    observacoes: form.observacoes.trim(),
    menor_idade: form.menorIdade,
    responsavel: form.responsavel.trim(),
    cpf_responsavel: form.cpfResponsavel.trim()
  };
}

function formatarArquivo(arquivo: ArquivoPacienteItemApi) {
  const nome = arquivo.nome || arquivo.caminho.split(/[\\/]/).pop() || "Arquivo";
  const contrato = nome.match(/^CONTRATO_.+?_(\d+)_(\d{8})_(\d{6})\.docx$/i);
  if (!contrato) return nome;
  const [, contratoId, data, hora] = contrato;
  return `Contrato #${contratoId} · versão de ${data.slice(6, 8)}/${data.slice(4, 6)}/${data.slice(0, 4)} às ${hora.slice(0, 2)}:${hora.slice(2, 4)}`;
}

function abrirArquivo(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function extrairNascimentoInfo(data: string) {
  const match = (data || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) {
    return { dia: "", mes: "", ano: "", idade: "" };
  }
  const [, dia, mes, ano] = match;
  const hoje = new Date();
  const nascimento = new Date(Number(ano), Number(mes) - 1, Number(dia));
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const antesDoAniversario =
    hoje.getMonth() < nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate());
  if (antesDoAniversario) idade -= 1;

  return {
    dia,
    mes: MESES_ABREV[Number(mes) - 1] || "",
    ano,
    idade: idade > 0 ? String(idade) : ""
  };
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function parseMoeda(valor: string | number | null | undefined) {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : 0;
  const texto = String(valor ?? "").trim();
  if (!texto) return 0;
  const normalizado = texto.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : 0;
}

function formatarMoedaInput(valor: string | number | null | undefined) {
  const texto = String(valor ?? "");
  const somenteDigitos = texto.replace(/\D/g, "");
  if (!somenteDigitos) return "";
  return formatarMoeda(Number(somenteDigitos) / 100);
}

const TAXAS_INFINITEPAY = {
  "Visa / Mastercard": [3.15, 5.39, 6.12, 6.85, 7.57, 8.28, 8.99, 9.69, 10.38, 11.06, 11.74, 12.40],
  "Elo / Amex / Hipercard": [4.91, 6.47, 7.20, 7.92, 8.63, 9.33, 10.03, 10.72, 11.41, 12.08, 12.75, 13.41]
} as const;

const FATORES_PAGBANK = [
  1.0526, 1.1101, 1.1273, 1.1447, 1.1624, 1.1803, 1.1984, 1.2167, 1.2352,
  1.2538, 1.2728, 1.2919, 1.3112, 1.3307, 1.3505, 1.3703, 1.3905, 1.4109
] as const;

type BandeiraInfinitePay = keyof typeof TAXAS_INFINITEPAY;

function arredondarCobrancaMinima(valor: number) {
  return Math.ceil((Math.max(0, valor) - 1e-9) * 100) / 100;
}

function clamp(numero: number, min: number, max: number) {
  return Math.min(Math.max(numero, min), max);
}

function dataBrParaIso(valor?: string) {
  const texto = String(valor || "").trim();
  const match = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return "";
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function apenasDigitos(texto: string) {
  return texto.replace(/\D/g, "");
}

function cpfValido(valor: string) {
  const numero = apenasDigitos(valor);
  if (!numero) return true;
  if (numero.length !== 11 || /^(\d)\1{10}$/.test(numero)) return false;
  let soma = 0;
  for (let indice = 0; indice < 9; indice += 1) soma += Number(numero[indice]) * (10 - indice);
  const digito1 = (soma * 10 % 11) % 10;
  if (digito1 !== Number(numero[9])) return false;
  soma = 0;
  for (let indice = 0; indice < 10; indice += 1) soma += Number(numero[indice]) * (11 - indice);
  const digito2 = (soma * 10 % 11) % 10;
  return digito2 === Number(numero[10]);
}

function validarPacienteForm(form: PacienteForm, original?: PacienteForm | null) {
  if (!form.nome.trim()) return "Informe o nome do paciente.";
  const cpfFoiAlterado = apenasDigitos(form.cpf) !== apenasDigitos(original?.cpf || "");
  if (form.cpf.trim() && (!original || cpfFoiAlterado) && !cpfValido(form.cpf)) return "O CPF do paciente é inválido.";
  if (form.menorIdade && !form.responsavel.trim()) return "Informe o responsável legal para paciente menor de idade.";
  const cpfResponsavelFoiAlterado = apenasDigitos(form.cpfResponsavel) !== apenasDigitos(original?.cpfResponsavel || "");
  if (form.cpfResponsavel.trim() && (!original || cpfResponsavelFoiAlterado) && !cpfValido(form.cpfResponsavel)) return "O CPF do responsável é inválido.";
  return null;
}

function formatarDataNascimentoInput(valor: string) {
  const digitos = apenasDigitos(valor).slice(0, 8);
  if (!digitos) return "";
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

function menorIdadePelaDataNascimento(valor: string) {
  const match = String(valor || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const nascimento = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
  if (
    nascimento.getFullYear() !== Number(match[3]) ||
    nascimento.getMonth() !== Number(match[2]) - 1 ||
    nascimento.getDate() !== Number(match[1])
  ) return null;
  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  if (
    hoje.getMonth() < nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate())
  ) idade -= 1;
  return idade >= 0 && idade < 18;
}

function atualizarNascimentoPaciente(form: PacienteForm, valor: string): PacienteForm {
  const dataNascimento = formatarDataNascimentoInput(valor);
  const menorDetectado = menorIdadePelaDataNascimento(dataNascimento);
  return {
    ...form,
    dataNascimento,
    menorIdade: menorDetectado ?? form.menorIdade
  };
}

function formatarCpfInput(valor: string) {
  const digitos = apenasDigitos(valor).slice(0, 11);
  if (!digitos) return "";
  if (digitos.length <= 3) return digitos;
  if (digitos.length <= 6) return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
  if (digitos.length <= 9) return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}

function formatarRgInput(valor: string) {
  const texto = valor.replace(/[^0-9a-z]/gi, "").toUpperCase().slice(0, 9);
  if (!texto) return "";
  if (texto.length <= 2) return texto;
  if (texto.length <= 5) return `${texto.slice(0, 2)}.${texto.slice(2)}`;
  if (texto.length <= 8) return `${texto.slice(0, 2)}.${texto.slice(2, 5)}.${texto.slice(5)}`;
  return `${texto.slice(0, 2)}.${texto.slice(2, 5)}.${texto.slice(5, 8)}-${texto.slice(8)}`;
}

function recebivelParaForm(item: RecebivelResumoApi): RecebivelForm {
  return {
    id: item.id,
    vencimento: dataBrParaIso(item.vencimento),
    valor: item.valor || "",
    formaPagamento: item.formaPagamento || "PIX",
    status: item.status || "Aberto",
    dataPagamento: dataBrParaIso(item.dataPagamento),
    observacao: item.observacao || ""
  };
}

function resumoFinanceiroCards(ficha?: FichaPacienteApi | null): ResumoFinanceiroCards {
  if (!ficha) {
    return { total: formatarMoeda(0), emAberto: formatarMoeda(0), atrasado: formatarMoeda(0), pagos: formatarMoeda(0) };
  }

  const resumo = ficha.financeiro;
  if (resumo) {
    return {
      total: resumo.total || formatarMoeda(0),
      emAberto: resumo.emAberto || formatarMoeda(0),
      atrasado: resumo.atrasado || formatarMoeda(0),
      pagos: resumo.pagos || formatarMoeda(0)
    };
  }

  const acumulado = ficha.recebiveis.reduce((total, item) => {
    const valor = parseMoeda(item.valor);
    const status = (item.status || "").toLowerCase();
    total.total += valor;
    if (status.includes("pago")) total.pagos += valor;
    else if (status.includes("atras")) total.atrasado += valor;
    else total.emAberto += valor;
    return total;
  }, { total: 0, emAberto: 0, atrasado: 0, pagos: 0 });

  return {
    total: formatarMoeda(acumulado.total),
    emAberto: formatarMoeda(acumulado.emAberto),
    atrasado: formatarMoeda(acumulado.atrasado),
    pagos: formatarMoeda(acumulado.pagos)
  };
}

function dataHojeIso() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = `${hoje.getMonth() + 1}`.padStart(2, "0");
  const dia = `${hoje.getDate()}`.padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarDataHora(valor?: string) {
  const texto = String(valor || "").trim();
  if (!texto) return "";
  const data = new Date(texto.replace(" ", "T"));
  if (Number.isNaN(data.getTime())) return texto;
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatarDataCurta(valor?: string) {
  const texto = String(valor || "").trim();
  if (!texto) return "";
  const data = new Date(texto.length <= 10 ? `${texto}T00:00:00` : texto.replace(" ", "T"));
  if (Number.isNaN(data.getTime())) return texto;
  return data.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
}

function lerArquivoComoBase64(arquivo: File) {
  return new Promise<string>((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result || ""));
    leitor.onerror = () => reject(new Error(`Falha ao ler o arquivo ${arquivo.name}.`));
    leitor.readAsDataURL(arquivo);
  });
}

function normalizarRegiao(valor: string) {
  return valor.trim().replace(/\s+/g, " ");
}

function fileirasDenticao(denticao: string) {
  if (denticao === "Decidua") {
    return {
      superior: FILEIRA_SUPERIOR_DECIDUA,
      inferior: FILEIRA_INFERIOR_DECIDUA
    };
  }
  return {
    superior: FILEIRA_SUPERIOR_PERMANENTE,
    inferior: FILEIRA_INFERIOR_PERMANENTE
  };
}

function selecaoEhArcada(valor: string) {
  return OPCOES_ARCADA.includes(valor as (typeof OPCOES_ARCADA)[number]);
}

function ordenarRegioes(denticao: string, regioes: string[]) {
  const ordemDentes = [...fileirasDenticao(denticao).superior, ...fileirasDenticao(denticao).inferior].map(String);
  return [...regioes].sort((a, b) => {
    const arcadaA = OPCOES_ARCADA.indexOf(a as (typeof OPCOES_ARCADA)[number]);
    const arcadaB = OPCOES_ARCADA.indexOf(b as (typeof OPCOES_ARCADA)[number]);
    if (arcadaA >= 0 && arcadaB >= 0) return arcadaA - arcadaB;
    if (arcadaA >= 0) return -1;
    if (arcadaB >= 0) return 1;
    const indiceA = ordemDentes.indexOf(a);
    const indiceB = ordemDentes.indexOf(b);
    if (indiceA >= 0 && indiceB >= 0) return indiceA - indiceB;
    if (indiceA >= 0) return -1;
    if (indiceB >= 0) return 1;
    return a.localeCompare(b, "pt-BR");
  });
}

function dentesDaSelecaoRegiao(valor: string, denticao: string) {
  const regiao = normalizarRegiao(valor);
  if (!regiao) return [];
  const fileiras = fileirasDenticao(denticao);
  if (regiao === "Arcada Superior") return fileiras.superior.map(String);
  if (regiao === "Arcada Inferior") return fileiras.inferior.map(String);
  if (regiao === "Arcadas Superior e Inferior") return [...fileiras.superior, ...fileiras.inferior].map(String);
  return [regiao];
}

function normalizarSelecaoRegiao(valor: string) {
  const regiao = normalizarRegiao(valor);
  if (!regiao) return "";
  if (regiao === "Arcada Completa") return "Arcadas Superior e Inferior";
  return regiao;
}

function subtotalProcedimento(item: ProcedimentoOrcamento) {
  return item.regioes.filter((regiao) => regiao.ativo).reduce((total, regiao) => total + regiao.valor, 0);
}

function limparCamposResponsavel(form: PacienteForm): PacienteForm {
  return {
    ...form,
    responsavel: "",
    cpfResponsavel: ""
  };
}

function mapProcedimentoCatalogoApi(item: ProcedimentoResumoApi): ProcedimentoCatalogo {
  return {
    id: item.id,
    nome: item.nome,
    valor: item.valorPadrao,
    categoria: item.categoria || "",
    duracaoPadraoMinutos: item.duracaoPadraoMinutos || 60,
    ativo: item.ativo,
    etapasPadrao: item.etapasPadrao || [],
    materiaisPadrao: item.materiaisPadrao || []
  };
}

export function PacientesPage({ busca, onLimparBusca, onNavegacaoConsumida, navegacao, pacientesAbas = {}, usuarioLogado = null }: PacientesPageProps) {
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  const navegacaoProcessadaRef = useRef<number | null>(null);
  const usuarioSessao = usuarioLogado || carregarUsuarioSessao();
  const usuarioPodeAprovarOrcamento = useMemo(() => {
    const perfil = String(usuarioSessao?.perfil || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
    return perfil === "administrador";
  }, [usuarioSessao?.perfil]);
  const usuarioPodeSuspenderTratamento = usuarioPodeAprovarOrcamento;
  const nivelFinanceiroModulo = useMemo(
    () => nivelPermissao(String(usuarioSessao?.modulos?.Financeiro || "Sem acesso")),
    [usuarioSessao?.modulos]
  );
  const usuarioPodeVerValoresFinanceiros = nivelFinanceiroModulo > 0;
  const nivelOrcamentosAba = useMemo(
    () => nivelPermissao(String(pacientesAbas.Orcamentos || "Sem acesso")),
    [pacientesAbas]
  );
  const usuarioPodeEditarOrcamento = nivelFinanceiroModulo >= 2 && nivelOrcamentosAba >= 2;
  const usuarioPodeAprovarOrcamentoComPermissao = usuarioPodeAprovarOrcamento && usuarioPodeEditarOrcamento;
  const [pacientes, setPacientes] = useState<PacienteResumoApi[]>([]);
  const [pacienteAtivoId, setPacienteAtivoId] = useState<number | null>(null);
  const [ficha, setFicha] = useState<FichaPacienteApi | null>(null);
  const [carregandoLista, setCarregandoLista] = useState(false);
  const [carregandoFicha, setCarregandoFicha] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [orcamentoAtivoId, setOrcamentoAtivoId] = useState<number | null>(null);
  const [novoForm, setNovoForm] = useState<PacienteForm>(FORM_INICIAL);
  const [editForm, setEditForm] = useState<PacienteForm>(FORM_INICIAL);
  const [salvandoNovo, setSalvandoNovo] = useState(false);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [agendandoAvaliacao, setAgendandoAvaliacao] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [agendamentoAvaliacaoNovo, setAgendamentoAvaliacaoNovo] = useState<AgendamentoAvaliacaoForm>(AGENDAMENTO_AVALIACAO_INICIAL);
  const [agendamentoAvaliacaoEdicao, setAgendamentoAvaliacaoEdicao] = useState<AgendamentoAvaliacaoForm>(AGENDAMENTO_AVALIACAO_INICIAL);
  const [abaPrincipal, setAbaPrincipal] = useState<AbaPrincipal>(() => {
    const salva = window.sessionStorage.getItem("soul-sul-paciente-aba-principal");
    return ABAS_PRINCIPAIS.some((aba) => aba.key === salva) ? salva as AbaPrincipal : "Cadastro";
  });
  const [abaClinica, setAbaClinica] = useState<AbaClinica>("Plano e ficha clínica");
  const [abaDocumentos, setAbaDocumentos] = useState<AbaDocumentos>("Documentos");
  const [secaoCadastro, setSecaoCadastro] = useState<CadastroSecao>("dados");
  const [modoComercial, setModoComercial] = useState<ModoComercial>("lista");
  const [modalOrcamentoAberto, setModalOrcamentoAberto] = useState(false);
  const [orcamentoEditandoId, setOrcamentoEditandoId] = useState<number | null>(null);
  const [orcamentoStatusAtual, setOrcamentoStatusAtual] = useState<"EM_ABERTO" | "APROVADO">("EM_ABERTO");
  const [excluindoOrcamentoId, setExcluindoOrcamentoId] = useState<number | null>(null);
  const [orcamentoDraft, setOrcamentoDraft] = useState<OrcamentoDraft>(() => ORCAMENTO_INICIAL(dataHojeIso()));
  const [novaObservacaoOrcamento, setNovaObservacaoOrcamento] = useState("");
  const [historicoOrcamento, setHistoricoOrcamento] = useState<OrcamentoHistoricoItemApi[]>([]);
  const [crmAtalhoStatus, setCrmAtalhoStatus] = useState<string>("Ligar novamente");
  const [crmAtalhoObservacao, setCrmAtalhoObservacao] = useState("");
  const [crmHistoricoOrcamento, setCrmHistoricoOrcamento] = useState<CrmResgateHistoricoItemApi[]>([]);
  const [crmUltimoContatoResumo, setCrmUltimoContatoResumo] = useState<{ em: string; por: string; observacao: string }>({ em: "", por: "", observacao: "" });
  const [salvandoCrmAtalho, setSalvandoCrmAtalho] = useState(false);
  const [planoPagamento, setPlanoPagamento] = useState<PlanoPagamento>(() => normalizarPlanoPagamento(null, 0, dataHojeIso()));
  const [planoPagamentoEditor, setPlanoPagamentoEditor] = useState<PlanoPagamento>(() => normalizarPlanoPagamento(null, 0, dataHojeIso()));
  const [parcelasPagamentoTexto, setParcelasPagamentoTexto] = useState("1");
  const [modalPagamentoAberto, setModalPagamentoAberto] = useState(false);
  const [valoresParcelasEditando, setValoresParcelasEditando] = useState<Record<number, string>>({});
  const [procedimentosCatalogo, setProcedimentosCatalogo] = useState<ProcedimentoCatalogo[]>([]);
  const [planoTratamento, setPlanoTratamento] = useState<PlanoTratamentoProcedimentoApi[]>([]);
  const [novoProcedimentoPlanoId, setNovoProcedimentoPlanoId] = useState("");
  const [novoProcedimentoPlanoNome, setNovoProcedimentoPlanoNome] = useState("");
  const [novoPassoPorProcedimento, setNovoPassoPorProcedimento] = useState<Record<number, string>>({});
  const [salvandoPlano, setSalvandoPlano] = useState(false);
  const [procedimentoSelecionado, setProcedimentoSelecionado] = useState<ProcedimentoCatalogo | null>(null);
  const [procedimentosOrcamento, setProcedimentosOrcamento] = useState<ProcedimentoOrcamento[]>([]);
  const [dentesContratados, setDentesContratados] = useState<number[]>([]);
  const [odontogramaElementos, setOdontogramaElementos] = useState<Array<{
    elemento: string;
    dente?: number | null;
    denticao?: string;
    procedimentos: string[];
  }>>([]);
  const [ordensServico, setOrdensServico] = useState<OrdemServicoResumoApi[]>([]);
  const [ordemServicoForm, setOrdemServicoForm] = useState<OrdemServicoForm>(ORDEM_SERVICO_INICIAL);
  const [salvandoOrdemServico, setSalvandoOrdemServico] = useState(false);
  const [salvandoCrmFinalizado, setSalvandoCrmFinalizado] = useState(false);
  const [denticaoClinica, setDenticaoClinica] = useState<(typeof DENTICOES_CLINICAS)[number]>("Todas");
  const [elementoClinicoAtivo, setElementoClinicoAtivo] = useState<number[]>([]);
  const [buscaOdontogramaClinico, setBuscaOdontogramaClinico] = useState("");
  const [salvandoOrcamento, setSalvandoOrcamento] = useState(false);
  const [confirmarDesaprovarId, setConfirmarDesaprovarId] = useState<number | null>(null);
  const [modalDistratoAberto, setModalDistratoAberto] = useState(false);
  const [carregandoDistrato, setCarregandoDistrato] = useState(false);
  const [salvandoDistrato, setSalvandoDistrato] = useState(false);
  const [distratoDraft, setDistratoDraft] = useState<DistratoDraft | null>(null);
  const [reaprovarOrcamentoId, setReaprovarOrcamentoId] = useState<number | null>(null);
  const [aprovarOrcamentoId, setAprovarOrcamentoId] = useState<number | null>(null);
  const [nfAprovacao, setNfAprovacao] = useState<"" | "SIM" | "NAO">("");
  const [tipoReaprovacao, setTipoReaprovacao] = useState<"ALTERACAO" | "NOVA" | "ACRESCIMO">("ALTERACAO");
  const [valorAcrescimoReaprovacao, setValorAcrescimoReaprovacao] = useState("");
  const [alterandoStatusOrcamentoId, setAlterandoStatusOrcamentoId] = useState<number | null>(null);
  const [menuOrcamentoAberto, setMenuOrcamentoAberto] = useState(false);
  const [modoReordenarOrcamento, setModoReordenarOrcamento] = useState(false);
  const [modalDescontoAberto, setModalDescontoAberto] = useState(false);
  const [descontoOrcamento, setDescontoOrcamento] = useState<DescontoOrcamento>(DESCONTO_INICIAL);
  const [descontoEditor, setDescontoEditor] = useState<DescontoOrcamento>(DESCONTO_INICIAL);
  const [modalRecebivelAberto, setModalRecebivelAberto] = useState(false);
  const [recebivelForm, setRecebivelForm] = useState<RecebivelForm | null>(null);
  const [recebivelModalModo, setRecebivelModalModo] = useState<RecebivelModalModo>("edicao");
  const [salvandoRecebivel, setSalvandoRecebivel] = useState(false);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [arquivosBoletosSelecionados, setArquivosBoletosSelecionados] = useState<File[]>([]);
  const [gerandoRecebimentoBoletos, setGerandoRecebimentoBoletos] = useState(false);
  const [valorLiquidoCalculadora, setValorLiquidoCalculadora] = useState("");
  const [bandeiraInfinitePay, setBandeiraInfinitePay] = useState<BandeiraInfinitePay>("Visa / Mastercard");
  const [mostrarTodosRecebiveisPaciente, setMostrarTodosRecebiveisPaciente] = useState(false);
  const [fotoVersao, setFotoVersao] = useState(0);
  const [fotoErro, setFotoErro] = useState(false);
  const ultimoCepNovo = useRef("");
  const ultimoCepEdicao = useRef("");
  const inputFotoPacienteRef = useRef<HTMLInputElement | null>(null);
  const inputBoletosRef = useRef<HTMLInputElement | null>(null);

  const pacienteDetalhe = ficha?.paciente ?? null;
  const fotoPacienteSrc = pacienteDetalhe?.fotoUrl ? `${urlFotoPaciente(pacienteDetalhe.id)}?v=${fotoVersao}` : "";
  const buscaAtiva = busca.trim().length > 0;
  const nascimentoInfo = extrairNascimentoInfo(editForm.dataNascimento);
  const orcamentoBloqueado = !usuarioPodeEditarOrcamento;
  const financeiroResumo = useMemo(() => resumoFinanceiroCards(ficha), [ficha]);
  const existemValoresEmAberto = useMemo(
    () => parseMoeda(ficha?.financeiro.emAberto || "") > 0 || parseMoeda(ficha?.financeiro.atrasado || "") > 0,
    [ficha?.financeiro.atrasado, ficha?.financeiro.emAberto]
  );
  const recebiveisVisiveisPaciente = useMemo(
    () => (ficha?.recebiveis || []).filter((item) =>
      mostrarTodosRecebiveisPaciente
        || STATUS_RECEBIVEIS_PACIENTE_VISIVEIS.includes((item.status || "A vencer") as typeof STATUS_RECEBIVEIS_PACIENTE_VISIVEIS[number])
    ),
    [ficha?.recebiveis, mostrarTodosRecebiveisPaciente]
  );
  const recebivelSelecionadoDetalhe = useMemo(
    () => ficha?.recebiveis.find((item) => item.id === recebivelForm?.id) || null,
    [ficha?.recebiveis, recebivelForm?.id]
  );
  const dentesSelecionadosOdontograma = useMemo(
    () =>
      [...new Set(
        orcamentoDraft.regioesSelecionadas
          .flatMap((item) => dentesDaSelecaoRegiao(item, orcamentoDraft.denticao))
          .filter((item) => /^\d+$/.test(item))
          .map((item) => Number(item))
      )],
    [orcamentoDraft.regioesSelecionadas]
  );
  const dentesContratoOrcamentoPermanente = useMemo(
    () =>
      [...new Set(
        procedimentosOrcamento
          .filter((item) => item.denticao !== "Decidua")
          .flatMap((item) => item.regioes)
          .filter((regiao) => regiao.ativo && regiao.dente != null && regiao.dente < 50)
          .map((regiao) => Number(regiao.dente))
      )],
    [procedimentosOrcamento]
  );
  const dentesContratoOrcamentoDecidua = useMemo(
    () =>
      [...new Set(
        procedimentosOrcamento
          .filter((item) => item.denticao === "Decidua")
          .flatMap((item) => item.regioes)
          .filter((regiao) => regiao.ativo && regiao.dente != null && regiao.dente >= 51 && regiao.dente <= 85)
          .map((regiao) => Number(regiao.dente))
      )],
    [procedimentosOrcamento]
  );
  const elementosOdontogramaVisiveis = useMemo(
    () =>
      odontogramaElementos.filter((item) => {
        if (item.dente == null) return true;
        if (denticaoClinica === "Todas") return true;
        return (item.denticao || "Permanente") === denticaoClinica;
      }),
    [odontogramaElementos, denticaoClinica]
  );
  const dentesContratadosClinicos = useMemo(
    () =>
      dentesContratados.filter((dente) => (
        denticaoClinica === "Todas"
          ? true
          : denticaoClinica === "Decidua"
            ? dente >= 51 && dente <= 85
            : dente < 50
      )),
    [dentesContratados, denticaoClinica]
  );

  useEffect(() => {
    if (abaClinica !== "Odontograma") return;
    setElementoClinicoAtivo(dentesContratadosClinicos);
  }, [abaClinica, denticaoClinica, dentesContratadosClinicos]);
  const elementosOdontogramaListados = useMemo(
    () => {
      const termo = normalizarTextoComparacao(buscaOdontogramaClinico);
      const base = !elementoClinicoAtivo.length
        ? elementosOdontogramaVisiveis
        : elementosOdontogramaVisiveis.filter((item) => item.dente != null && elementoClinicoAtivo.includes(item.dente));
      if (!termo) return base;
      return base.filter((item) => normalizarTextoComparacao([
        item.elemento,
        item.denticao || "",
        ...(item.procedimentos || [])
      ].join(" ")).includes(termo));
    },
    [buscaOdontogramaClinico, elementoClinicoAtivo, elementosOdontogramaVisiveis]
  );
  const abasFichaDisponiveis = useMemo(
    () =>
      ABAS_FICHA.filter((aba) => {
        if (!usuarioPodeVerValoresFinanceiros && (aba.principal === "Financeiro" || aba.principal === "Comercial")) {
          return false;
        }
        const chave = MAPA_PERMISSAO_ABAS_PACIENTE[aba.label] || aba.label;
        return nivelPermissao(String(pacientesAbas[chave] || "Sem acesso")) > 0;
      }),
    [pacientesAbas, usuarioPodeVerValoresFinanceiros]
  );
  const abasFichaTopo = useMemo(
    () =>
      abasFichaDisponiveis.filter(
        (aba, indice, lista) =>
          lista.findIndex((item) => item.principal === aba.principal && !item.clinica && !item.documentos) === indice
          || aba.principal === "Clínico"
          || aba.principal === "Documentos"
      ).filter((aba, indice, lista) => lista.findIndex((item) => item.principal === aba.principal) === indice),
    [abasFichaDisponiveis]
  );
  const acessoAbaAtual = useMemo(() => {
    if (!usuarioPodeVerValoresFinanceiros && (abaPrincipal === "Financeiro" || abaPrincipal === "Comercial")) return 0;
    const abaAtual = ABAS_FICHA.find((aba) => {
      if (aba.principal !== abaPrincipal) return false;
      if (aba.clinica && aba.clinica !== abaClinica) return false;
      if (aba.documentos && aba.documentos !== abaDocumentos) return false;
      return true;
    });
    if (!abaAtual) return 0;
    const chave = MAPA_PERMISSAO_ABAS_PACIENTE[abaAtual.label] || abaAtual.label;
    return nivelPermissao(String(pacientesAbas[chave] || "Sem acesso"));
  }, [abaPrincipal, abaClinica, abaDocumentos, pacientesAbas, usuarioPodeVerValoresFinanceiros]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (confirmarDesaprovarId) {
        setConfirmarDesaprovarId(null);
        return;
      }
      if (modalRecebivelAberto) {
        setModalRecebivelAberto(false);
        return;
      }
      if (modalPagamentoAberto) {
        setModalPagamentoAberto(false);
        return;
      }
      if (modalDescontoAberto) {
        setModalDescontoAberto(false);
        return;
      }
      if (menuOrcamentoAberto) {
        setMenuOrcamentoAberto(false);
        return;
      }
      if (modalOrcamentoAberto) {
        setModalOrcamentoAberto(false);
        return;
      }
      if (modalNovoAberto) {
        setModalNovoAberto(false);
        return;
      }
      if (orcamentoAtivoId) {
        setOrcamentoAtivoId(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    confirmarDesaprovarId,
    menuOrcamentoAberto,
    modalDescontoAberto,
    modalNovoAberto,
    modalOrcamentoAberto,
    modalPagamentoAberto,
    modalRecebivelAberto,
    orcamentoAtivoId
  ]);

  async function carregarLista() {
    setCarregandoLista(true);
    setErro(null);
    try {
      const lista = await listarPacientesApi(busca);
      setPacientes(lista);
      if (navegacao?.pacienteId) {
        setPacienteAtivoId(navegacao.pacienteId);
      } else if (buscaAtiva && pacienteAtivoId == null) {
        setPacienteAtivoId(null);
        setFicha(null);
      }
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao carregar pacientes.");
    } finally {
      setCarregandoLista(false);
    }
  }

  async function carregarFicha(pacienteId: number) {
    setCarregandoFicha(true);
    setErro(null);
    try {
      const [resposta, odontograma] = await Promise.all([
        fichaPacienteApi(pacienteId),
        odontogramaPacienteApi(pacienteId).catch(() => ({ dentes_contratados: [], elementos: [] }))
      ]);
      const ordens = await listarOrdensServicoPacienteApi(pacienteId).catch(() => []);
      const plano = await listarPlanoTratamentoApi(pacienteId).catch(() => []);
      setFicha(resposta);
      setDentesContratados(odontograma.dentes_contratados || []);
      setOdontogramaElementos(odontograma.elementos || []);
      setOrdensServico(ordens);
      setPlanoTratamento(plano);
      setElementoClinicoAtivo([]);
      setEditForm(mapPacienteParaForm(resposta.paciente));
      if (navegacao?.abrirOrcamento && resposta.contratos[0]) {
        setOrcamentoAtivoId(resposta.contratos[0].id);
      }
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao carregar ficha do paciente.");
      setDentesContratados([]);
      setOdontogramaElementos([]);
      setOrdensServico([]);
      setPlanoTratamento([]);
    } finally {
      setCarregandoFicha(false);
    }
  }

  useEffect(() => {
    carregarLista();
  }, [busca]);

  useEffect(() => {
    let ativo = true;
    listarProcedimentosApi("")
      .then((lista) => {
        if (!ativo) return;
        setProcedimentosCatalogo(lista.map(mapProcedimentoCatalogoApi));
      })
      .catch(() => {
        if (!ativo) return;
        setProcedimentosCatalogo([]);
      });
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (pacienteAtivoId) carregarFicha(pacienteAtivoId);
    else setFicha(null);
  }, [pacienteAtivoId]);

  useEffect(() => {
    if (!navegacao) return;
    if (navegacaoProcessadaRef.current === navegacao.chave) return;
    navegacaoProcessadaRef.current = navegacao.chave;
    if (navegacao.abrirNovoPaciente) {
      setModalNovoAberto(true);
      setPacienteAtivoId(null);
      setFicha(null);
    } else if (navegacao.pacienteId) {
      setPacienteAtivoId(navegacao.pacienteId);
      onLimparBusca?.();
    }
    if (navegacao.abrirOrcamento) setAbaPrincipal("Comercial");
    else if (navegacao.abaPrincipal) setAbaPrincipal(navegacao.abaPrincipal);
    onNavegacaoConsumida?.(navegacao.chave);
  }, [navegacao, onLimparBusca, onNavegacaoConsumida]);

  useEffect(() => {
    window.sessionStorage.setItem("soul-sul-paciente-aba-principal", abaPrincipal);
  }, [abaPrincipal]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (!erro && !feedback) return;
    feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [erro, feedback]);

  function agoraBr() {
    const agora = new Date();
    return `${String(agora.getDate()).padStart(2, "0")}/${String(agora.getMonth() + 1).padStart(2, "0")}/${agora.getFullYear()} ${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
  }

  async function agendarAvaliacaoCrmPaciente(
    pacienteId: number,
    dadosPaciente: { nome: string; prontuario?: string; telefone?: string; crm?: FichaPacienteApi["crm"] | null },
    agendamento: AgendamentoAvaliacaoForm
  ) {
    if (!agendamento.data || !agendamento.hora) {
      throw new Error("Informe a data e a hora da avaliação.");
    }
    if (!dadosPaciente.nome.trim()) {
      throw new Error("O paciente precisa ter nome para agendar a avaliação.");
    }
    if (!String(dadosPaciente.telefone || "").trim()) {
      throw new Error("Informe o telefone do paciente antes de agendar a avaliação.");
    }

    const dataBr = agendamento.data.split("-").reverse().join("/");
    await salvarAgendamentoAgenda({
      pacienteId,
      nomePaciente: dadosPaciente.nome.trim(),
      prontuario: String(dadosPaciente.prontuario || "").trim(),
      telefone: String(dadosPaciente.telefone || "").trim(),
      profissionalId: 0,
      profissionalNome: "Avaliação",
      tipoAtendimentoId: 0,
      tipoAtendimentoNome: "Avaliação",
      data: dataBr,
      horaInicio: agendamento.hora,
      horaFim: adicionarMinutos(agendamento.hora, 45),
      duracaoMinutos: 45,
      status: "Agendado",
      agendadoPor: "CRM",
      agendadoEm: agoraBr(),
      observacoes: "Lead agendado diretamente pela ficha do paciente.",
      procedimentos: [{ nome: "Avaliação", origem: "manual", duracaoMinutos: 45 }]
    });

    const crmItem = await adicionarPacienteAvaliacaoCrmApi(pacienteId);
    await atualizarCrmApi(crmItem.id, {
      etapa_funil: "Agendou avaliação",
      canal: crmItem.canal || dadosPaciente.crm?.canal || "Facebook",
      campanha: crmItem.campanha || dadosPaciente.crm?.campanha || "",
      conjunto_anuncio: crmItem.conjuntoAnuncio || "",
      anuncio: crmItem.anuncio || "",
      responsavel: crmItem.responsavel || "",
      proximo_contato: agendamento.data,
      observacao: crmItem.observacao || "Avaliação agendada diretamente pela ficha do paciente.",
      ultima_interacao: crmItem.ultimaInteracao || ""
    });
  }

  useEffect(() => {
    const cep = novoForm.cep.replace(/\D/g, "");
    if (cep.length !== 8 || cep === ultimoCepNovo.current) return;
    const timer = window.setTimeout(async () => {
      await aplicarCep(novoForm, setNovoForm);
      ultimoCepNovo.current = cep;
    }, 350);
    return () => window.clearTimeout(timer);
  }, [novoForm.cep]);

  useEffect(() => {
    const cep = editForm.cep.replace(/\D/g, "");
    if (cep.length !== 8 || cep === ultimoCepEdicao.current) return;
    const timer = window.setTimeout(async () => {
      await aplicarCep(editForm, setEditForm);
      ultimoCepEdicao.current = cep;
    }, 350);
    return () => window.clearTimeout(timer);
  }, [editForm.cep]);

  const procedimentosFiltrados = useMemo(() => {
    const termo = normalizarTextoComparacao(orcamentoDraft.termoProcedimento);
    if (!termo) return [];
    return procedimentosCatalogo.filter((item) => normalizarTextoComparacao(item.nome).includes(termo)).slice(0, 8);
  }, [orcamentoDraft.termoProcedimento, procedimentosCatalogo]);
  const totalOrcamento = useMemo(
    () => procedimentosOrcamento.reduce((total, item) => total + subtotalProcedimento(item), 0),
    [procedimentosOrcamento]
  );
  const descontoPercentualAplicado = useMemo(
    () => clamp(parseMoeda(descontoOrcamento.percentual), 0, 100),
    [descontoOrcamento.percentual]
  );
  const descontoValorAplicado = useMemo(
    () => clamp(parseMoeda(descontoOrcamento.valor), 0, totalOrcamento),
    [descontoOrcamento.valor, totalOrcamento]
  );
  const totalDesconto = useMemo(
    () => Math.min(totalOrcamento, Math.round(((totalOrcamento * descontoPercentualAplicado / 100) + descontoValorAplicado) * 100) / 100),
    [descontoPercentualAplicado, descontoValorAplicado, totalOrcamento]
  );
  const valorContratadoAplicado = useMemo(
    () => clamp(parseMoeda(descontoOrcamento.contratado), 0, totalOrcamento),
    [descontoOrcamento.contratado, totalOrcamento]
  );
  const totalOrcamentoFinal = useMemo(
    () => valorContratadoAplicado || Math.max(0, Math.round((totalOrcamento - totalDesconto) * 100) / 100),
    [totalDesconto, totalOrcamento, valorContratadoAplicado]
  );
  const procedimentosContratadosPaciente = useMemo(() => {
    const nomesContratados = Array.from(new Set(
      (ficha?.contratos || [])
        .filter((contrato) => (contrato.status || "").toUpperCase() === "APROVADO")
        .flatMap((contrato) => contrato.procedimentos || [])
        .map((nome) => String(nome || "").trim())
        .filter(Boolean)
    ));
    return nomesContratados.map<ProcedimentoOrdemServicoOpcao>((nomeContratado) => {
      const catalogo = procedimentosCatalogo.find((item) =>
        item.ativo !== false && normalizarTextoComparacao(item.nome) === normalizarTextoComparacao(nomeContratado)
      );
      return {
        value: catalogo ? String(catalogo.id) : `nome::${nomeContratado}`,
        id: catalogo?.id ?? null,
        nome: catalogo?.nome ?? nomeContratado,
        etapasPadrao: catalogo?.etapasPadrao || []
      };
    });
  }, [ficha?.contratos, procedimentosCatalogo]);
  const procedimentoOrdemServicoSelecionado = useMemo(
    () => procedimentosContratadosPaciente.find((item) => item.value === ordemServicoForm.procedimentoId) || null,
    [ordemServicoForm.procedimentoId, procedimentosContratadosPaciente]
  );

  useEffect(() => {
    if (!modalNovoAberto) return;
    if (novoForm.prontuario.trim()) return;
    let cancelado = false;
    buscarProximoProntuarioApi()
      .then((resultado) => {
        if (cancelado) return;
        setNovoForm((atual) => atual.prontuario.trim() ? atual : { ...atual, prontuario: resultado.prontuario || "" });
      })
      .catch(() => {
        // mantém o preenchimento manual atual se a API não responder
      });
    return () => {
      cancelado = true;
    };
  }, [modalNovoAberto, novoForm.prontuario]);

  useEffect(() => {
    setPlanoPagamento((atual) => normalizarPlanoPagamento(atual, totalOrcamentoFinal, orcamentoDraft.data));
  }, [totalOrcamentoFinal, orcamentoDraft.data]);

  useEffect(() => {
    if (!modalPagamentoAberto) return;
    setPlanoPagamentoEditor((atual) => normalizarPlanoPagamento(atual, totalOrcamentoFinal, orcamentoDraft.data));
  }, [modalPagamentoAberto, totalOrcamentoFinal, orcamentoDraft.data]);

  async function salvarNovoPaciente(agendarAvaliacao = false) {
    const erroValidacao = validarPacienteForm(novoForm);
    if (erroValidacao) {
      setErro(erroValidacao);
      return;
    }
    setSalvandoNovo(true);
    setAgendandoAvaliacao(agendarAvaliacao);
    setErro(null);
    try {
      const criado = await criarPacienteApi(mapFormParaPayload(novoForm));
      let mensagem = "Paciente criado com sucesso.";
      if (agendarAvaliacao) {
        await agendarAvaliacaoCrmPaciente(
          criado.id,
          {
            nome: criado.nome,
            prontuario: criado.prontuario,
            telefone: criado.telefone,
            crm: null
          },
          agendamentoAvaliacaoNovo
        );
        mensagem = "Paciente criado e avaliação agendada no CRM.";
      }
      setModalNovoAberto(false);
      setNovoForm(FORM_INICIAL);
      setAgendamentoAvaliacaoNovo(AGENDAMENTO_AVALIACAO_INICIAL());
      setEditForm(mapPacienteParaForm(criado));
      setFicha((atual) => (
        atual && atual.paciente.id === criado.id
          ? { ...atual, paciente: criado }
          : atual
      ));
      setPacientes((atual) => {
        const resumoCriado = mapPacienteDetalheParaResumo(criado);
        const indice = atual.findIndex((item) => item.id === criado.id);
        if (indice >= 0) {
          const proximo = [...atual];
          proximo[indice] = resumoCriado;
          return proximo;
        }
        return [resumoCriado, ...atual];
      });
      setFeedback(mensagem);
      setPacienteAtivoId(criado.id);
      try {
        await carregarLista();
      } catch (refreshError) {
        console.warn("Paciente criado, mas houve falha ao recarregar a lista.", refreshError);
      }
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao criar paciente.");
    } finally {
      setSalvandoNovo(false);
      setAgendandoAvaliacao(false);
    }
  }

  async function salvarEdicaoPaciente(agendarAvaliacao = false) {
    if (!pacienteAtivoId) return;
    const erroValidacao = validarPacienteForm(editForm, mapPacienteParaForm(pacienteDetalhe));
    if (erroValidacao) {
      setErro(erroValidacao);
      return;
    }
    setSalvandoEdicao(true);
    setAgendandoAvaliacao(agendarAvaliacao);
    setErro(null);
    try {
      const atualizado = await atualizarPacienteApi(pacienteAtivoId, mapFormParaPayload(editForm));
      setEditForm(mapPacienteParaForm(atualizado));
      setFicha((atual) => (atual ? { ...atual, paciente: atualizado } : atual));
      setPacientes((atual) => {
        const resumoAtualizado = mapPacienteDetalheParaResumo(atualizado);
        const indice = atual.findIndex((item) => item.id === atualizado.id);
        if (indice >= 0) {
          const proximo = [...atual];
          proximo[indice] = resumoAtualizado;
          return proximo;
        }
        return busca.trim()
          ? [resumoAtualizado, ...atual]
          : atual;
      });
      if (agendarAvaliacao) {
        await agendarAvaliacaoCrmPaciente(
          pacienteAtivoId,
          {
            nome: atualizado.nome,
            prontuario: atualizado.prontuario,
            telefone: atualizado.telefone,
            crm: ficha?.crm || null
          },
          agendamentoAvaliacaoEdicao
        );
        setFeedback("Paciente atualizado e avaliação agendada no CRM.");
      } else {
        setFeedback("Paciente atualizado com sucesso.");
      }
      try {
        await carregarLista();
      } catch (refreshError) {
        console.warn("Paciente salvo, mas houve falha ao recarregar a lista.", refreshError);
      }
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao atualizar paciente.");
    } finally {
      setSalvandoEdicao(false);
      setAgendandoAvaliacao(false);
    }
  }

  async function alternarSuspensaoTratamentoPaciente(suspender: boolean) {
    if (!pacienteAtivoId || !pacienteDetalhe || !usuarioPodeSuspenderTratamento) return;
    if (suspender) {
      const confirmou = window.confirm(`Confirma suspender o tratamento de ${pacienteDetalhe.nome}?`);
      if (!confirmou) return;
    } else {
      const confirmou = window.confirm(`Confirma liberar o tratamento de ${pacienteDetalhe.nome}?`);
      if (!confirmou) return;
    }
    const observacao = suspender
      ? String(
          window.prompt(
            "Observação da suspensão do tratamento (opcional):",
            pacienteDetalhe.tratamentoSuspensoObservacao || ""
          ) || ""
        ).trim()
      : "";
    setErro(null);
    try {
      const atualizado = await atualizarSuspensaoTratamentoPacienteApi(pacienteAtivoId, {
        suspenso: suspender,
        observacao
      });
      setEditForm(mapPacienteParaForm(atualizado));
      setFicha((atual) => (atual ? { ...atual, paciente: atualizado } : atual));
      setPacientes((atual) => {
        const resumoAtualizado = mapPacienteDetalheParaResumo(atualizado);
        const indice = atual.findIndex((item) => item.id === atualizado.id);
        if (indice < 0) return atual;
        const proximo = [...atual];
        proximo[indice] = resumoAtualizado;
        return proximo;
      });
      setFeedback(suspender ? "Tratamento suspenso com sucesso." : "Tratamento liberado com sucesso.");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao atualizar o tratamento do paciente.");
    }
  }

  async function enviarPacienteFinalizadoParaCrm() {
    if (!pacienteAtivoId) return;
    setSalvandoCrmFinalizado(true);
    setErro(null);
    try {
      if (ficha?.crm?.finalizado) {
        await reativarPacienteCrmApi(pacienteAtivoId);
        setFeedback("Paciente reativado e removido da lista de finalizados do CRM.");
      } else {
        await marcarPacienteFinalizadoCrmApi(pacienteAtivoId);
        setFeedback("Paciente enviado para a lista de finalizados do CRM.");
      }
      await carregarFicha(pacienteAtivoId);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao atualizar paciente no CRM.");
    } finally {
      setSalvandoCrmFinalizado(false);
    }
  }

  async function enviarFotoPaciente(event: ChangeEvent<HTMLInputElement>) {
    if (!pacienteAtivoId) return;
    const arquivo = event.target.files?.[0];
    if (!arquivo) return;
    setEnviandoFoto(true);
    setErro(null);
    try {
      await enviarFotoPacienteApi(pacienteAtivoId, arquivo);
      setFotoErro(false);
      setFotoVersao(Date.now());
      setFeedback("Foto do paciente atualizada com sucesso.");
      await carregarLista();
      await carregarFicha(pacienteAtivoId);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao enviar foto do paciente.");
    } finally {
      setEnviandoFoto(false);
      event.target.value = "";
    }
  }

  useEffect(() => {
    setFotoErro(false);
    setFotoVersao(Date.now());
  }, [pacienteDetalhe?.id, pacienteDetalhe?.fotoUrl]);

  function selecionarArquivosBoletos(event: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(event.target.files || []).filter((arquivo) => arquivo.type.startsWith("image/"));
    if (!arquivos.length) return;
    setArquivosBoletosSelecionados((atual) => {
      const vistos = new Set(atual.map((item) => `${item.name}-${item.size}-${item.lastModified}`));
      const proximos = [...atual];
      arquivos.forEach((arquivo) => {
        const chave = `${arquivo.name}-${arquivo.size}-${arquivo.lastModified}`;
        if (!vistos.has(chave)) {
          vistos.add(chave);
          proximos.push(arquivo);
        }
      });
      return proximos;
    });
    event.target.value = "";
  }

  function removerArquivoBoleto(indice: number) {
    setArquivosBoletosSelecionados((atual) => atual.filter((_, itemIndice) => itemIndice !== indice));
  }

  function moverArquivoBoleto(indice: number, direcao: -1 | 1) {
    setArquivosBoletosSelecionados((atual) => {
      const destino = indice + direcao;
      if (destino < 0 || destino >= atual.length) return atual;
      const proximos = [...atual];
      [proximos[indice], proximos[destino]] = [proximos[destino], proximos[indice]];
      return proximos;
    });
  }

  async function gerarRecebimentoBoletos() {
    if (!pacienteAtivoId) return;
    if (!arquivosBoletosSelecionados.length) {
      setErro("Selecione ao menos um print do boleto para gerar o documento.");
      return;
    }
    setGerandoRecebimentoBoletos(true);
    setErro(null);
    try {
      const imagens = await Promise.all(
        arquivosBoletosSelecionados.map(async (arquivo) => ({
          nome: arquivo.name,
          conteudo_base64: await lerArquivoComoBase64(arquivo)
        }))
      );
      const arquivoGerado = await gerarRecebimentoBoletosPacienteApi(pacienteAtivoId, { imagens });
      setArquivosBoletosSelecionados([]);
      setFeedback("Recebimento de boletos gerado e salvo em Documentos.");
      await carregarFicha(pacienteAtivoId);
      abrirArquivo(urlDocumentoPaciente(pacienteAtivoId, arquivoGerado.nome, true));
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao gerar o recebimento de boletos.");
    } finally {
      setGerandoRecebimentoBoletos(false);
    }
  }

  function renderCalculadoraFinanceiraOrcamento(valorInicial = 0) {
    const valorDigitado = parseMoeda(valorLiquidoCalculadora);
    const valorLiquido = valorDigitado > 0 ? valorDigitado : valorInicial;
    const valorBoleto = arredondarCobrancaMinima(valorLiquido * 1.08);
    const taxasInfinite = TAXAS_INFINITEPAY[bandeiraInfinitePay];
    const parcelas = Array.from({ length: FATORES_PAGBANK.length }, (_, indice) => {
      const quantidade = indice + 1;
      const taxaInfinite = taxasInfinite[indice];
      const totalInfinite = taxaInfinite == null
        ? null
        : arredondarCobrancaMinima(valorLiquido / (1 - taxaInfinite / 100));
      const totalPagBank = arredondarCobrancaMinima(valorLiquido * FATORES_PAGBANK[indice]);
      return { quantidade, taxaInfinite, totalInfinite, totalPagBank };
    });

    return (
      <section className="budget-finance-calculator">
        <div className="budget-finance-calculator-head">
          <div>
            <span className="panel-kicker">Calculadora financeira</span>
            <h4>Quanto cobrar para receber o valor desejado</h4>
            <p>Informe o valor líquido que a clínica precisa receber. Os totais abaixo já compensam as taxas.</p>
          </div>
          <label className="budget-finance-value-field">
            <span>Quero receber</span>
            <input inputMode="numeric" placeholder={valorInicial > 0 ? formatarMoeda(valorInicial) : "R$ 0,00"} value={valorLiquidoCalculadora} onChange={(event) => setValorLiquidoCalculadora(formatarMoedaInput(event.target.value))} />
            {valorInicial > 0 && valorDigitado <= 0 ? <small>Usando o total atual do orçamento.</small> : null}
          </label>
        </div>

        {valorLiquido > 0 ? (
          <div className="budget-finance-results">
            <article className="budget-finance-boleto">
              <div>
                <span className="panel-kicker">Boleto</span>
                <strong>{formatarMoeda(valorBoleto)}</strong>
                <small>Valor mínimo com 8% de taxa de segurança</small>
              </div>
              <div className="budget-finance-entry-grid">
                {[30, 15, 10].map((percentual) => {
                  const entrada = arredondarCobrancaMinima(valorBoleto * percentual / 100);
                  return (
                    <div key={percentual}>
                      <span>Entrada {percentual}%</span>
                      <strong>{formatarMoeda(entrada)}</strong>
                      <small>Saldo {formatarMoeda(valorBoleto - entrada)}</small>
                    </div>
                  );
                })}
              </div>
            </article>

            <article className="budget-finance-card-table">
              <div className="budget-finance-card-table-head">
                <div><span className="panel-kicker">Cartão de crédito</span><strong>InfinitePay × PagBank</strong></div>
                <label>
                  <span>Bandeira na InfinitePay</span>
                  <select value={bandeiraInfinitePay} onChange={(event) => setBandeiraInfinitePay(event.target.value as BandeiraInfinitePay)}>
                    {Object.keys(TAXAS_INFINITEPAY).map((bandeira) => <option key={bandeira}>{bandeira}</option>)}
                  </select>
                </label>
              </div>
              <div className="budget-finance-table-scroll">
                <table>
                  <thead><tr><th>Parcelas</th><th>InfinitePay</th><th>PagBank</th><th>Menor cobrança</th></tr></thead>
                  <tbody>
                    {parcelas.map((item) => {
                      const menor = item.totalInfinite == null ? "PagBank" : item.totalInfinite <= item.totalPagBank ? "InfinitePay" : "PagBank";
                      return (
                        <tr key={item.quantidade}>
                          <td><strong>{item.quantidade}x</strong></td>
                          <td>
                            {item.totalInfinite == null ? "—" : formatarMoeda(item.totalInfinite)}
                            {item.totalInfinite == null || item.taxaInfinite == null ? null : <small>{item.quantidade}x de {formatarMoeda(item.totalInfinite / item.quantidade)} • {item.taxaInfinite.toFixed(2).replace(".", ",")}%</small>}
                          </td>
                          <td>{formatarMoeda(item.totalPagBank)}<small>{item.quantidade}x de {formatarMoeda(item.totalPagBank / item.quantidade)}</small></td>
                          <td><span className="budget-finance-best">{menor}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="budget-finance-note">O valor por parcela é o total dividido pela quantidade de parcelas. Valores mínimos são arredondados para cima em centavos.</p>
            </article>
          </div>
        ) : <span className="budget-finance-empty">Digite o valor desejado para comparar boleto, InfinitePay e PagBank.</span>}
      </section>
    );
  }

  async function aplicarCep(form: PacienteForm, setter: (valor: PacienteForm) => void) {
    const cep = form.cep.replace(/\D/g, "");
    if (cep.length !== 8) return;
    try {
      const dados = await buscarCepApi(cep);
      setter({
        ...form,
        endereco: dados.logradouro || "",
        bairro: dados.bairro || "",
        cidade: dados.localidade || "",
        estado: dados.uf || ""
      });
    } catch {
      return;
    }
  }

  function abrirModalPagamento() {
    if (orcamentoBloqueado) return;
    setValoresParcelasEditando({});
    const planoNormalizado = normalizarPlanoPagamento(planoPagamento, totalOrcamentoFinal, orcamentoDraft.data);
    setPlanoPagamentoEditor(planoNormalizado);
    setParcelasPagamentoTexto(String(planoNormalizado.parcelas));
    setModalPagamentoAberto(true);
  }

  function fecharModalPagamento() {
    setValoresParcelasEditando({});
    setParcelasPagamentoTexto(String(planoPagamento.parcelas || 1));
    setModalPagamentoAberto(false);
  }

  function confirmarModalPagamento() {
    setValoresParcelasEditando({});
    const planoNormalizado = normalizarPlanoPagamento(planoPagamentoEditor, totalOrcamentoFinal, orcamentoDraft.data);
    setPlanoPagamento(planoNormalizado);
    setParcelasPagamentoTexto(String(planoNormalizado.parcelas));
    setModalPagamentoAberto(false);
  }

  function atualizarPlanoPagamentoBase(campo: "entrada" | "parcelas", valor: boolean | number) {
    if (campo === "entrada") {
      setPlanoPagamentoEditor((atual) => {
        const habilitar = Boolean(valor);
        if (habilitar === atual.entrada) return atual;
        if (habilitar) {
          const linhas = [
            {
              indice: 0,
              descricao: "Entrada",
              data: orcamentoDraft.data || dataHojeIso(),
              forma: "PIX" as FormaPagamentoOpcao,
              valor: 0,
              parcelasCartao: 1
            },
            ...atual.linhas.map((linha, indice) => ({ ...linha, indice: indice + 1, descricao: String(indice + 1) }))
          ];
          return { ...atual, entrada: true, linhas };
        }
        return {
          ...atual,
          entrada: false,
          linhas: atual.linhas.slice(1).map((linha, indice) => ({ ...linha, indice, descricao: String(indice + 1) }))
        };
      });
      return;
    }
    setPlanoPagamentoEditor((atual) => normalizarPlanoPagamento({
      ...atual,
      parcelas: Number(valor)
    }, totalOrcamentoFinal, orcamentoDraft.data));
  }

  function aplicarQuantidadeParcelas(valorTexto: string) {
    const somenteDigitos = valorTexto.replace(/\D/g, "");
    setParcelasPagamentoTexto(somenteDigitos);
    if (!somenteDigitos) return;
    const parcelas = Math.min(MAX_PARCELAS_CONTRATO, Math.max(1, Number(somenteDigitos)));
    atualizarPlanoPagamentoBase("parcelas", parcelas);
  }

  function concluirQuantidadeParcelas() {
    const parcelas = Math.min(MAX_PARCELAS_CONTRATO, Math.max(1, Number(parcelasPagamentoTexto) || planoPagamentoEditor.parcelas || 1));
    setParcelasPagamentoTexto(String(parcelas));
    atualizarPlanoPagamentoBase("parcelas", parcelas);
  }

  function atualizarFormaParcela(indice: number, forma: FormaPagamentoOpcao) {
    setPlanoPagamentoEditor((atual) => recalcularPlanoPagamentoAPartir({
      ...atual,
      linhas: atual.linhas.map((linha, linhaIndice) => linhaIndice >= indice
        ? {
          ...linha,
          forma,
          parcelasCartao: forma === "CARTAO_CREDITO" ? Math.max(1, atual.linhas[indice]?.parcelasCartao || 1) : 1
        }
        : linha)
    }, totalOrcamentoFinal, orcamentoDraft.data, indice));
  }

  function atualizarParcelasCartao(indice: number, parcelasCartao: number) {
    setPlanoPagamentoEditor((atual) => recalcularPlanoPagamentoAPartir({
      ...atual,
      linhas: atual.linhas.map((linha, linhaIndice) => linhaIndice >= indice && linha.forma === "CARTAO_CREDITO"
        ? { ...linha, parcelasCartao: Math.min(MAX_PARCELAS_CARTAO_CREDITO, Math.max(1, parcelasCartao)) }
        : linha)
    }, totalOrcamentoFinal, orcamentoDraft.data, indice));
  }

  function atualizarValorParcela(indice: number, valorTexto: string) {
    const valor = parseMoeda(valorTexto);
    setPlanoPagamentoEditor((atual) => recalcularPlanoPagamentoAPartir({
      ...atual,
      linhas: atual.linhas.map((linha, linhaIndice) => linhaIndice === indice ? { ...linha, valor } : linha)
    }, totalOrcamentoFinal, orcamentoDraft.data, indice));
  }

  function iniciarEdicaoValorParcela(indice: number, valor: number) {
    setValoresParcelasEditando((atual) => ({
      ...atual,
      [indice]: valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }));
  }

  function alterarTextoValorParcela(indice: number, valorTexto: string) {
    setValoresParcelasEditando((atual) => ({
      ...atual,
      [indice]: valorTexto
    }));
  }

  function concluirEdicaoValorParcela(indice: number) {
    const valorTexto = valoresParcelasEditando[indice];
    if (valorTexto != null) {
      atualizarValorParcela(indice, valorTexto);
    }
    setValoresParcelasEditando((atual) => {
      const proximo = { ...atual };
      delete proximo[indice];
      return proximo;
    });
  }

  function atualizarDataParcela(indice: number, data: string) {
    setPlanoPagamentoEditor((atual) => recalcularPlanoPagamentoAPartir({
      ...atual,
      linhas: atual.linhas.map((linha, linhaIndice) => linhaIndice === indice ? { ...linha, data } : linha)
    }, totalOrcamentoFinal, orcamentoDraft.data, indice));
  }

  function abrirRecebivel(item: RecebivelResumoApi) {
    setRecebivelModalModo("edicao");
    setRecebivelForm(recebivelParaForm(item));
    setModalRecebivelAberto(true);
  }

  async function enviarPacienteCanceladoParaCrm() {
    if (!pacienteAtivoId) return;
    setSalvandoCrmFinalizado(true);
    setErro(null);
    try {
      if (ficha?.crm?.cancelado) {
        await removerPacienteCanceladoCrmApi(pacienteAtivoId);
        setFeedback("Paciente removido da lista de cancelados do CRM.");
      } else {
        await marcarPacienteCanceladoCrmApi(pacienteAtivoId);
        setFeedback("Paciente enviado para a lista de cancelados do CRM.");
      }
      await carregarFicha(pacienteAtivoId);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao atualizar cancelamento no CRM.");
    } finally {
      setSalvandoCrmFinalizado(false);
    }
  }

  function abrirRecebivelParaBaixa(item: RecebivelResumoApi) {
    setRecebivelModalModo("baixa");
    setRecebivelForm({
      ...recebivelParaForm(item),
      status: "Pago",
      dataPagamento: dataHojeIso(),
      formaPagamento: item.formaPagamento || "PIX"
    });
    setModalRecebivelAberto(true);
  }

  function fecharRecebivel() {
    if (salvandoRecebivel) return;
    setModalRecebivelAberto(false);
    setRecebivelForm(null);
    setRecebivelModalModo("edicao");
  }

  function aplicarStatusRecebivel(status: typeof STATUS_RECEBIVEIS_MODAL[number]) {
    if (!recebivelForm) return;
    setRecebivelForm({
      ...recebivelForm,
      status,
      dataPagamento: status === "Pago" ? (recebivelForm.dataPagamento || dataHojeIso()) : ""
    });
  }

  function marcarRecebivelPagoHoje() {
    if (!recebivelForm) return;
    setRecebivelModalModo("baixa");
    setRecebivelForm({
      ...recebivelForm,
      status: "Pago",
      dataPagamento: dataHojeIso()
    });
  }

  async function salvarRecebivel(payloadOverride?: Partial<RecebivelAtualizacaoPayload>) {
    if (!pacienteAtivoId || !recebivelForm) return;
    setSalvandoRecebivel(true);
    setErro(null);
    try {
      const exigeSenhaRetroativa = !usuarioPodeAprovarOrcamento && (
        recebivelModalModo === "baixa"
          ? Boolean(recebivelForm.dataPagamento && recebivelForm.dataPagamento < dataHojeIso())
          : Boolean(
            (recebivelSelecionadoDetalhe?.vencimento && recebivelSelecionadoDetalhe.vencimento < dataHojeIso())
            || (recebivelForm.dataPagamento && recebivelForm.dataPagamento < dataHojeIso())
            || (recebivelForm.vencimento && recebivelForm.vencimento < dataHojeIso())
          )
      );
      const senhaAdministrativa = exigeSenhaRetroativa
        ? window.prompt("Alterações retroativas exigem a senha administrativa:")
        : "";
      if (exigeSenhaRetroativa && senhaAdministrativa === null) return;
      if (recebivelModalModo === "baixa") {
        await baixarRecebivelPacienteApi(pacienteAtivoId, recebivelForm.id, {
          data_pagamento: recebivelForm.dataPagamento || dataHojeIso(),
          forma_pagamento: recebivelForm.formaPagamento || "PIX",
          conta_caixa: recebivelForm.formaPagamento || "PIX",
          observacao: recebivelForm.observacao || "",
          senha_administrativa: senhaAdministrativa || ""
        });
        setFeedback("Parcela baixada com sucesso.");
        await carregarFicha(pacienteAtivoId);
        setModalRecebivelAberto(false);
        setRecebivelForm(null);
        setRecebivelModalModo("edicao");
        return;
      }
      const payload: RecebivelAtualizacaoPayload = {
        paciente_nome: ficha?.paciente.nome || "",
        prontuario: ficha?.paciente.prontuario || "",
        vencimento: recebivelForm.vencimento,
        valor: parseMoeda(recebivelForm.valor),
        forma_pagamento: recebivelForm.formaPagamento || "PIX",
        status: recebivelForm.status || "Aberto",
        data_pagamento: recebivelForm.dataPagamento,
        observacao: recebivelForm.observacao || "",
        ...payloadOverride,
        senha_administrativa: senhaAdministrativa || ""
      };
      await atualizarRecebivelPacienteApi(pacienteAtivoId, recebivelForm.id, payload);
      setFeedback(payload.status === "Pago" ? "Parcela baixada com sucesso." : "Recebível atualizado com sucesso.");
      await carregarFicha(pacienteAtivoId);
      setModalRecebivelAberto(false);
      setRecebivelForm(null);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao atualizar recebível.");
    } finally {
      setSalvandoRecebivel(false);
    }
  }

  async function baixarRecebivel(item: RecebivelResumoApi) {
    abrirRecebivelParaBaixa(item);
  }

  async function recarregarPlanoTratamento() {
    if (!pacienteAtivoId) return;
    setPlanoTratamento(await listarPlanoTratamentoApi(pacienteAtivoId));
  }

  async function adicionarProcedimentoAoPlano() {
    if (!pacienteAtivoId || (!novoProcedimentoPlanoId && !novoProcedimentoPlanoNome.trim())) return;
    setSalvandoPlano(true);
    try {
      await adicionarProcedimentoPlanoApi(pacienteAtivoId, {
        procedimento_id: Number(novoProcedimentoPlanoId || 0),
        procedimento_nome: novoProcedimentoPlanoNome.trim(),
        incluir_passos_padrao: true
      });
      setNovoProcedimentoPlanoId("");
      setNovoProcedimentoPlanoNome("");
      await recarregarPlanoTratamento();
      setFeedback("Procedimento adicionado ao plano de tratamento.");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao adicionar procedimento.");
    } finally {
      setSalvandoPlano(false);
    }
  }

  async function adicionarPassoAoPlano(planoId: number) {
    const titulo = (novoPassoPorProcedimento[planoId] || "").trim();
    if (!titulo) return;
    setSalvandoPlano(true);
    try {
      await adicionarPassoPlanoApi(planoId, { titulo });
      setNovoPassoPorProcedimento((atual) => ({ ...atual, [planoId]: "" }));
      await recarregarPlanoTratamento();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao adicionar passo.");
    } finally {
      setSalvandoPlano(false);
    }
  }

  async function alterarStatusProcedimentoPlano(planoId: number, status: PlanoTratamentoProcedimentoApi["status"]) {
    await atualizarProcedimentoPlanoApi(planoId, status);
    await recarregarPlanoTratamento();
  }

  async function alterarPassoPlano(passo: PlanoTratamentoPassoApi, alteracoes: Partial<PlanoTratamentoPassoApi>) {
    await atualizarPassoPlanoApi({ ...passo, ...alteracoes });
    await recarregarPlanoTratamento();
  }

  async function removerPassoPlano(passoId: number) {
    await excluirPassoPlanoApi(passoId);
    await recarregarPlanoTratamento();
  }

  function renderPlanoTratamento() {
    const totalPassos = planoTratamento.reduce((total, item) => total + item.passos.length, 0);
    const passosConcluidos = planoTratamento.reduce((total, item) => total + item.passos.filter((passo) => passo.status === "Concluido").length, 0);
    return (
      <div className="treatment-plan-shell">
        <div className="treatment-plan-header">
          <div>
            <span className="panel-kicker">Plano de tratamento</span>
            <h3>Procedimentos e etapas clínicas</h3>
            <p>Os procedimentos de contratos aprovados aparecem automaticamente. Acrescente os passos de cada protocolo e acompanhe a execução.</p>
          </div>
          <div className="treatment-plan-summary"><strong>{passosConcluidos}/{totalPassos}</strong><span>passos concluídos</span></div>
        </div>
        {acessoAbaAtual >= 2 ? (
          <div className="treatment-plan-add">
            <select value={novoProcedimentoPlanoId} onChange={(event) => { setNovoProcedimentoPlanoId(event.target.value); if (event.target.value) setNovoProcedimentoPlanoNome(""); }}>
              <option value="">Selecione um procedimento do catálogo</option>
              {procedimentosCatalogo.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
            </select>
            <input value={novoProcedimentoPlanoNome} onChange={(event) => { setNovoProcedimentoPlanoNome(event.target.value); if (event.target.value) setNovoProcedimentoPlanoId(""); }} placeholder="Ou informe outro procedimento" />
            <button type="button" className="primary-action" onClick={() => void adicionarProcedimentoAoPlano()} disabled={salvandoPlano || (!novoProcedimentoPlanoId && !novoProcedimentoPlanoNome.trim())}><Plus size={17} /> Adicionar procedimento</button>
          </div>
        ) : null}
        <div className="treatment-procedure-list">
          {planoTratamento.map((procedimento) => (
            <article className="treatment-procedure-card" key={procedimento.id}>
              <div className="treatment-procedure-head">
                <div><span className="treatment-origin">{procedimento.origem}{procedimento.contratoId ? ` #${procedimento.contratoId}` : ""}</span><h4>{procedimento.nome}</h4></div>
                <select value={procedimento.status} disabled={acessoAbaAtual < 2} onChange={(event) => void alterarStatusProcedimentoPlano(procedimento.id, event.target.value as PlanoTratamentoProcedimentoApi["status"])}>
                  {(["Planejado", "Em andamento", "Concluido", "Suspenso", "Cancelado"] as const).map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
              <div className="treatment-step-list">
                {procedimento.passos.map((passo, indice) => (
                  <div className={`treatment-step ${passo.status === "Concluido" ? "done" : ""}`} key={passo.id}>
                    <span className="treatment-step-index">{indice + 1}</span>
                    <div className="treatment-step-main"><strong>{passo.titulo}</strong>{passo.dataRealizacao ? <span>Realizado em {passo.dataRealizacao.split("-").reverse().join("/")}</span> : passo.dataPrevista ? <span>Previsto para {passo.dataPrevista.split("-").reverse().join("/")}</span> : null}</div>
                    <input type="date" aria-label="Data prevista" value={passo.dataPrevista || ""} disabled={acessoAbaAtual < 2} onChange={(event) => void alterarPassoPlano(passo, { dataPrevista: event.target.value })} />
                    <select value={passo.status} disabled={acessoAbaAtual < 2} onChange={(event) => void alterarPassoPlano(passo, { status: event.target.value as PlanoTratamentoPassoApi["status"] })}>
                      {(["Pendente", "Agendado", "Concluido", "Cancelado"] as const).map((status) => <option key={status}>{status}</option>)}
                    </select>
                    {acessoAbaAtual >= 2 ? <button type="button" className="icon-action compact" title="Excluir passo" onClick={() => void removerPassoPlano(passo.id)}><X size={15} /></button> : null}
                  </div>
                ))}
                {!procedimento.passos.length ? <span className="empty-inline">Nenhum passo cadastrado neste procedimento.</span> : null}
              </div>
              {acessoAbaAtual >= 2 ? <div className="treatment-step-add"><input value={novoPassoPorProcedimento[procedimento.id] || ""} onChange={(event) => setNovoPassoPorProcedimento((atual) => ({ ...atual, [procedimento.id]: event.target.value }))} onKeyDown={(event) => { if (event.key === "Enter") void adicionarPassoAoPlano(procedimento.id); }} placeholder="Novo passo: cirurgia, remoção de pontos, reabertura..." /><button type="button" className="ghost-action" disabled={salvandoPlano} onClick={() => void adicionarPassoAoPlano(procedimento.id)}><Plus size={16} /> Adicionar passo</button></div> : null}
            </article>
          ))}
          {!planoTratamento.length ? <div className="treatment-plan-empty"><strong>Nenhum procedimento no plano.</strong><span>Aprove um orçamento ou adicione um procedimento manualmente para começar.</span></div> : null}
        </div>
      </div>
    );
  }

  function renderFinanceiroSection() {
    return (
      <div className="finance-shell">
        <div className="finance-overview">
          <div className="finance-summary-card">
            <span>Total</span>
            <strong>{financeiroResumo.total}</strong>
          </div>
          <div className="finance-summary-card">
            <span>Em aberto</span>
            <strong>{financeiroResumo.emAberto}</strong>
          </div>
          <div className="finance-summary-card finance-summary-card-alert">
            <span>Atrasado</span>
            <strong>{financeiroResumo.atrasado}</strong>
          </div>
          <div className="finance-summary-card finance-summary-card-ok">
            <span>Pagos</span>
            <strong>{financeiroResumo.pagos}</strong>
          </div>
        </div>

        {ficha?.recebiveis.length ? (
          <div className="finance-board">
            <div className="finance-form-actions">
              <button
                type="button"
                className="ghost-action compact"
                onClick={() => setMostrarTodosRecebiveisPaciente((atual) => !atual)}
              >
                {mostrarTodosRecebiveisPaciente ? "Ocultar suspensos/cancelados" : "Exibir tudo"}
              </button>
            </div>
            <div className="finance-board-header">
              <span>Parcela</span>
              <span>Vencimento</span>
              <span>Forma</span>
              <span>Valor</span>
              <span>Status</span>
              <span>Ações</span>
            </div>
            <div className="finance-board-body">
              {recebiveisVisiveisPaciente.map((item) => (
                <div className="finance-row" key={item.id}>
                  <div className="finance-row-main">
                    <strong>{item.parcela ? `Parcela ${item.parcela}` : "Recebível avulso"}</strong>
                    <span>{item.observacao || "Plano de pagamento do paciente"}</span>
                  </div>
                  <span>{item.vencimento || "-"}</span>
                  <span>{item.formaPagamento || "-"}</span>
                  <strong>{item.valor}</strong>
                  <span className={`finance-status ${(item.status || "a-vencer").toLowerCase().replace(/\s+/g, "-")}`}>
                    {item.status || "A vencer"}
                  </span>
                  <div className="finance-row-actions">
                    {(item.status || "").toLowerCase().includes("pago") ? null : (
                      <button type="button" className="ghost-action compact" onClick={() => baixarRecebivel(item)} disabled={salvandoRecebivel}>
                        Baixar
                      </button>
                    )}
                    <button type="button" className="primary-action compact" onClick={() => abrirRecebivel(item)} disabled={salvandoRecebivel}>
                      Editar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : <span className="empty-inline">Sem lançamentos financeiros.</span>}
      </div>
    );
  }

  function abrirNovoOrcamento() {
    if (!usuarioPodeEditarOrcamento) {
      setErro("Você só pode visualizar orçamentos. É necessária permissão de edição em Financeiro/Orçamentos.");
      return;
    }
    setErro(null);
    setOrcamentoDraft(ORCAMENTO_INICIAL(dataHojeIso()));
    setNovaObservacaoOrcamento("");
    setHistoricoOrcamento([]);
    setCrmAtalhoStatus("Ligar novamente");
    setCrmAtalhoObservacao("");
    setCrmHistoricoOrcamento([]);
    setCrmUltimoContatoResumo({ em: "", por: "", observacao: "" });
    setDescontoOrcamento(DESCONTO_INICIAL);
    setDescontoEditor(DESCONTO_INICIAL);
    setPlanoPagamento(normalizarPlanoPagamento(null, 0, dataHojeIso()));
    setPlanoPagamentoEditor(normalizarPlanoPagamento(null, 0, dataHojeIso()));
    setProcedimentoSelecionado(null);
    setProcedimentosOrcamento([]);
    setOrcamentoEditandoId(null);
    setOrcamentoStatusAtual("EM_ABERTO");
    setModoComercial("lista");
    setModalOrcamentoAberto(true);
  }

  async function carregarOrcamentoNoEstado(contratoId: number) {
    if (!pacienteAtivoId) return;
    setErro(null);
    const detalhe = await detalharOrcamentoPacienteApi(pacienteAtivoId, contratoId);
    setOrcamentoEditandoId(contratoId);
    setOrcamentoStatusAtual(detalhe.status === "APROVADO" ? "APROVADO" : "EM_ABERTO");
    setOrcamentoDraft({
      clinica: detalhe.clinica || CLINICAS_ORCAMENTO[0],
      criadoPor: detalhe.criadoPor || CRIADORES_ORCAMENTO[0],
      data: detalhe.data ? detalhe.data.split("/").reverse().join("-") : dataHojeIso(),
      dataRetornoCrm: detalhe.dataRetornoCrm ? detalhe.dataRetornoCrm.split("/").reverse().join("-") : dataHojeIso(),
      observacoes: detalhe.observacoes || "",
      tabela: detalhe.tabela || TABELAS_ORCAMENTO[0],
      termoProcedimento: "",
      profissional: PROFISSIONAIS_ORCAMENTO[0],
      regiaoInput: "",
      regioesSelecionadas: [],
      denticao: DENTICOES[0],
      valorUnitario: "",
      nfSolicitada: detalhe.nfSolicitada ? "SIM" : "NAO"
    });
    setNovaObservacaoOrcamento("");
    setHistoricoOrcamento(detalhe.historico || []);
    setCrmAtalhoStatus(detalhe.crmStatus || "Ligar novamente");
    setCrmAtalhoObservacao("");
    setCrmHistoricoOrcamento(detalhe.crmHistorico || []);
    setCrmUltimoContatoResumo({
      em: detalhe.crmUltimoContatoEm || "",
      por: detalhe.crmUltimoContatoPor || "",
      observacao: detalhe.crmObservacaoContato || "",
    });
    setDescontoOrcamento({
      percentual: detalhe.descontoPercentual ? String(detalhe.descontoPercentual).replace(".", ",") : "",
      valor: detalhe.descontoValor ? formatarMoeda(detalhe.descontoValor) : "",
      contratado: detalhe.valorContratado ? formatarMoeda(detalhe.valorContratado) : "",
      validade: detalhe.validadeOrcamento ? detalhe.validadeOrcamento.split("/").reverse().join("-") : ""
    });
    setDescontoEditor({
      percentual: detalhe.descontoPercentual ? String(detalhe.descontoPercentual).replace(".", ",") : "",
      valor: detalhe.descontoValor ? formatarMoeda(detalhe.descontoValor) : "",
      contratado: detalhe.valorContratado ? formatarMoeda(detalhe.valorContratado) : "",
      validade: detalhe.validadeOrcamento ? detalhe.validadeOrcamento.split("/").reverse().join("-") : ""
    });
    setProcedimentoSelecionado(null);
    const procedimentosCarregados = detalhe.itens.map((item, index) => ({
        id: index + 1,
        nome: item.procedimento,
        profissional: item.profissional,
        denticao: item.denticao,
        tabela: detalhe.tabela || TABELAS_ORCAMENTO[0],
        clinica: detalhe.clinica || CLINICAS_ORCAMENTO[0],
        criadoPor: detalhe.criadoPor || CRIADORES_ORCAMENTO[0],
        expandido: true,
        regioes: item.regioes.map((regiao, regiaoIndex) => ({
          id: (index + 1) * 1000 + regiaoIndex + 1,
          nome: regiao.regiao,
          valor: regiao.valor,
          ativo: regiao.ativo,
          faces: regiao.faces
        }))
      }));
    setProcedimentosOrcamento(procedimentosCarregados);
    const totalDetalhe = procedimentosCarregados.reduce((total, item) => total + subtotalProcedimento(item), 0);
    const planoCarregado = planoPagamentoDaApi(detalhe.planoPagamento, detalhe.entrada, detalhe.parcelas, totalDetalhe, detalhe.data ? detalhe.data.split("/").reverse().join("-") : dataHojeIso());
    setPlanoPagamento(planoCarregado);
    setPlanoPagamentoEditor(planoCarregado);
  }

  async function abrirOrcamentoExistente(contratoId: number) {
    try {
      await carregarOrcamentoNoEstado(contratoId);
      setModoComercial("contrato");
      setOrcamentoAtivoId(contratoId);
      setModalOrcamentoAberto(true);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao carregar orçamento.");
    }
  }

  async function abrirContratoNaAba(contratoId: number) {
    try {
      await carregarOrcamentoNoEstado(contratoId);
      setModoComercial("contrato");
      setOrcamentoAtivoId(contratoId);
      setModalOrcamentoAberto(false);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao carregar contrato.");
    }
  }

  function selecionarProcedimento(item: ProcedimentoCatalogo) {
    setProcedimentoSelecionado(item);
    setOrcamentoDraft((atual) => ({
      ...atual,
      termoProcedimento: "",
      valorUnitario: formatarMoeda(item.valor),
      regiaoInput: atual.regiaoInput || "",
      regioesSelecionadas: atual.regioesSelecionadas
    }));
  }

  function adicionarRegiaoSelecionada(valor: string) {
    const regiao = normalizarSelecaoRegiao(valor);
    if (!regiao) return;
    setOrcamentoDraft((atual) => {
      if (atual.regioesSelecionadas.includes(regiao)) {
        return { ...atual, regiaoInput: "" };
      }
      let base = atual.regioesSelecionadas;
      if (regiao === "Arcadas Superior e Inferior") {
        base = base.filter((item) => item !== "Arcada Superior" && item !== "Arcada Inferior");
      } else if (regiao === "Arcada Superior" || regiao === "Arcada Inferior") {
        base = base.filter((item) => item !== "Arcadas Superior e Inferior");
      }
      return {
        ...atual,
        regiaoInput: "",
        regioesSelecionadas: ordenarRegioes(atual.denticao, [...base, regiao])
      };
    });
  }

  function removerRegiaoSelecionada(valor: string) {
    const regiao = normalizarSelecaoRegiao(valor);
    setOrcamentoDraft((atual) => ({
      ...atual,
      regioesSelecionadas: atual.regioesSelecionadas.filter((item) => item !== regiao)
    }));
  }

  function alternarRegiaoSelecionada(valor: string) {
    const regiao = normalizarSelecaoRegiao(valor);
    if (!regiao) return;
    setOrcamentoDraft((atual) => {
      const jaSelecionada = atual.regioesSelecionadas.includes(regiao);
      let base = atual.regioesSelecionadas;
      if (regiao === "Arcadas Superior e Inferior") {
        base = base.filter((item) => item !== "Arcada Superior" && item !== "Arcada Inferior");
      } else if (regiao === "Arcada Superior" || regiao === "Arcada Inferior") {
        base = base.filter((item) => item !== "Arcadas Superior e Inferior");
      }
      const proximas = jaSelecionada ? base.filter((item) => item !== regiao) : [...base, regiao];
      return {
        ...atual,
        regioesSelecionadas: ordenarRegioes(atual.denticao, proximas)
      };
    });
  }

  function atualizarFacesRegiao(procedimentoId: number, regiaoId: number, face: string) {
    setProcedimentosOrcamento((atual) => atual.map((item) => {
      if (item.id !== procedimentoId) return item;
      return {
        ...item,
        regioes: item.regioes.map((regiao) => {
          if (regiao.id !== regiaoId) return regiao;
          const faces = regiao.faces.includes(face)
            ? regiao.faces.filter((itemFace) => itemFace !== face)
            : [...regiao.faces, face];
          return { ...regiao, faces };
        })
      };
    }));
  }

  function atualizarValorRegiao(procedimentoId: number, regiaoId: number, valor: string) {
    const numerico = parseMoeda(valor);
    setProcedimentosOrcamento((atual) => atual.map((item) => {
      if (item.id !== procedimentoId) return item;
      return {
        ...item,
        regioes: item.regioes.map((regiao) => regiao.id === regiaoId ? { ...regiao, valor: Number.isFinite(numerico) ? numerico : 0 } : regiao)
      };
    }));
  }

  function alternarRegiaoAtiva(procedimentoId: number, regiaoId: number) {
    setProcedimentosOrcamento((atual) => atual.map((item) => {
      if (item.id !== procedimentoId) return item;
      return {
        ...item,
        regioes: item.regioes.map((regiao) => regiao.id === regiaoId ? { ...regiao, ativo: !regiao.ativo } : regiao)
      };
    }));
  }

  function alternarProcedimentoExpandido(procedimentoId: number) {
    setProcedimentosOrcamento((atual) => atual.map((item) => item.id === procedimentoId ? { ...item, expandido: !item.expandido } : item));
  }

  function moverProcedimentoOrcamento(procedimentoId: number, direcao: "up" | "down") {
    setProcedimentosOrcamento((atual) => {
      const indiceAtual = atual.findIndex((item) => item.id === procedimentoId);
      if (indiceAtual < 0) return atual;
      const proximoIndice = direcao === "up" ? indiceAtual - 1 : indiceAtual + 1;
      if (proximoIndice < 0 || proximoIndice >= atual.length) return atual;
      const copia = [...atual];
      const [item] = copia.splice(indiceAtual, 1);
      copia.splice(proximoIndice, 0, item);
      return copia;
    });
  }

  function imprimirOrcamentoAtual() {
    const validadeInformada = window.prompt("Informe a validade deste orçamento (DD/MM/AAAA):", descontoOrcamento.validade ? descontoOrcamento.validade.split("-").reverse().join("/") : "");
    if (validadeInformada === null) return;
    const validadeTexto = validadeInformada.trim() || "NÃO INFORMADA";
    const matchValidade = validadeInformada.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (matchValidade) {
      const iso = `${matchValidade[3]}-${matchValidade[2]}-${matchValidade[1]}`;
      setDescontoOrcamento((atual) => ({ ...atual, validade: iso }));
    }
    const janela = window.open("", "_blank", "width=960,height=720");
    if (!janela) return;
    const linhas = procedimentosOrcamento.map((item) => {
      const detalhes = item.regioes
        .filter((regiao) => regiao.ativo)
        .map((regiao) => `
          <tr>
            <td>${regiao.nome}</td>
            <td>${formatarMoeda(regiao.valor)}</td>
          </tr>
        `)
        .join("");
      if (!detalhes) return "";
      return `
        <section style="margin-bottom:24px;">
          <h3 style="margin:0 0 10px;font-size:18px;">${item.nome}</h3>
          <div style="margin-bottom:8px;color:#555;">${item.clinica} | ${item.profissional}</div>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="text-align:left;border-bottom:1px solid #ddd;padding:6px 0;">REGIÃO</th>
                <th style="text-align:right;border-bottom:1px solid #ddd;padding:6px 0;">VALOR</th>
              </tr>
            </thead>
            <tbody>${detalhes}</tbody>
          </table>
          <div style="text-align:right;margin-top:8px;font-weight:700;">SUBTOTAL: ${formatarMoeda(subtotalProcedimento(item))}</div>
        </section>
      `;
    }).join("");

    janela.document.write(`
      <html>
        <head>
          <title>ORÇAMENTO</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #222; }
            h1 { margin: 0 0 12px; }
            h3 { text-transform: uppercase; }
            td { padding: 6px 0; border-bottom: 1px solid #eee; }
            .header { display:flex; justify-content:space-between; gap:24px; align-items:flex-start; margin-bottom:28px; }
            .brand { display:flex; gap:14px; align-items:flex-start; }
            .brand-mark { width:150px; height:52px; display:flex; align-items:center; justify-content:flex-start; }
            .brand-mark img { display:block; max-width:150px; max-height:52px; object-fit:contain; }
            .brand-copy small { display:block; color:#6b645c; letter-spacing:.12em; text-transform:uppercase; margin-bottom:4px; }
            .warning { margin:18px 0 22px; padding:14px 16px; border:1px solid #d8c9aa; background:#fbf6ec; color:#5e5347; font-size:13px; line-height:1.5; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">
              <div class="brand-mark"><img src="${logoSoulSul}" alt="Soul Sul" /></div>
              <div class="brand-copy">
                <small>SOUL SUL CLÍNICA</small>
                <h1>ORÇAMENTO</h1>
              </div>
            </div>
            <div style="text-align:right;font-size:13px;line-height:1.6;">
              <div>RUA TENENTE CORONEL CARDOSO, 82, CENTRO.</div>
              <div>CAMPOS DOS GOYTACAZES/RJ</div>
              <div>CEP 28035-042</div>
              <div>WHATSAPP (22) 3025-4300</div>
            </div>
          </div>
          <div style="margin-bottom:24px;">
            <div><strong>CLÍNICA:</strong> ${orcamentoDraft.clinica}</div>
            <div><strong>CRIADO POR:</strong> ${orcamentoDraft.criadoPor}</div>
            <div><strong>DATA:</strong> ${orcamentoDraft.data}</div>
            <div><strong>VALIDADE:</strong> ${validadeTexto}</div>
          </div>
          <div class="warning">
            ESTE DOCUMENTO TEM CARÁTER EXCLUSIVO DE ORÇAMENTO E NÃO POSSUI VALIDADE DE CONTRATO. A FORMALIZAÇÃO CONTRATUAL SOMENTE OCORRE APÓS APROVAÇÃO E ASSINATURA DO INSTRUMENTO PRÓPRIO.
          </div>
          ${linhas}
          ${totalDesconto > 0 ? `<div style="margin-top:16px;text-align:right;color:#9d3d32;font-weight:700;">DESCONTO: ${descontoPercentualAplicado ? `${descontoPercentualAplicado.toFixed(2).replace(".", ",")}%` : ""}${descontoPercentualAplicado && descontoValorAplicado ? " + " : ""}${descontoValorAplicado ? formatarMoeda(descontoValorAplicado) : ""}</div>` : ""}
          <div style="margin-top:24px;font-size:20px;font-weight:800;text-align:right;">TOTAL: ${formatarMoeda(totalOrcamentoFinal)}</div>
        </body>
      </html>
    `);
    janela.document.close();
    janela.focus();
    janela.print();
  }

  function abrirModalDesconto() {
    if (orcamentoBloqueado) return;
    setDescontoEditor(descontoOrcamento);
    setMenuOrcamentoAberto(false);
    setModalDescontoAberto(true);
  }

  function confirmarDesconto() {
    const percentual = clamp(parseMoeda(descontoEditor.percentual), 0, 100);
    const valorFixo = clamp(parseMoeda(descontoEditor.valor), 0, totalOrcamento);
    setDescontoOrcamento({
      percentual: percentual ? String(percentual).replace(".", ",") : "",
      valor: valorFixo ? formatarMoeda(valorFixo) : "",
      contratado: parseMoeda(descontoEditor.contratado) ? formatarMoeda(parseMoeda(descontoEditor.contratado)) : "",
      validade: descontoEditor.validade
    });
    setModalDescontoAberto(false);
  }

  function resumoDescontoTexto() {
    if (!totalDesconto) return "";
    const partes: string[] = [];
    if (descontoValorAplicado) partes.push(formatarMoeda(descontoValorAplicado));
    if (descontoPercentualAplicado) partes.push(`${descontoPercentualAplicado.toFixed(2).replace(".", ",")}%`);
    return partes.join(" + ");
  }

  function redefinirOrdemServicoForm(procedimentoId = "") {
    setOrdemServicoForm({
      procedimentoId,
      procedimentoNomeManual: "",
      cor: "",
      escala: "",
      elementoArcada: "",
      cargaImediata: false,
      retornoSolicitado: "",
      observacao: "",
      etapas: [{ id: Date.now(), etapa: "", descricaoOutro: "" }]
    });
  }

  function adicionarEtapaOrdemServico() {
    setOrdemServicoForm((atual) => ({
      ...atual,
      etapas: [...atual.etapas, { id: Date.now(), etapa: "", descricaoOutro: "" }]
    }));
  }

  function atualizarEtapaOrdemServico(etapaId: number, parcial: Partial<{ etapa: string; descricaoOutro: string }>) {
    setOrdemServicoForm((atual) => ({
      ...atual,
      etapas: atual.etapas.map((item) => item.id === etapaId ? {
        ...item,
        ...parcial,
        descricaoOutro: parcial.etapa && parcial.etapa !== "Outro" ? "" : (parcial.descricaoOutro ?? item.descricaoOutro)
      } : item)
    }));
  }

  function removerEtapaOrdemServico(etapaId: number) {
    setOrdemServicoForm((atual) => ({
      ...atual,
      etapas: atual.etapas.length <= 1 ? atual.etapas : atual.etapas.filter((item) => item.id !== etapaId)
    }));
  }

  async function salvarOrdemServicoPaciente() {
    if (!pacienteAtivoId) return;
    const procedimentoNomeOrdem =
      procedimentoOrdemServicoSelecionado?.nome?.trim()
      || ordemServicoForm.procedimentoNomeManual.trim();
    if (!procedimentoNomeOrdem) {
      setErro("Informe o procedimento da ordem de serviço.");
      return;
    }
    const etapas = ordemServicoForm.etapas
      .map((item) => ({
        etapa: item.etapa.trim(),
        descricao_outro: item.descricaoOutro.trim()
      }))
      .filter((item) => item.etapa);
    if (!etapas.length) {
      setErro("Selecione ao menos uma etapa para a ordem de serviço.");
      return;
    }
    if (etapas.some((item) => item.etapa === "Outro" && !item.descricao_outro)) {
      setErro("Descreva a etapa quando selecionar Outro.");
      return;
    }
    if (!ordemServicoForm.elementoArcada.trim()) {
      setErro("Informe o elemento ou arcada.");
      return;
    }
    if (!ordemServicoForm.retornoSolicitado) {
      setErro("Informe a data de retorno solicitada.");
      return;
    }
    setSalvandoOrdemServico(true);
    setErro(null);
    try {
      const ordem = await criarOrdemServicoPacienteApi(pacienteAtivoId, {
        procedimento_id: procedimentoOrdemServicoSelecionado?.id ?? 0,
        procedimento_nome: procedimentoNomeOrdem,
        material: "",
        material_outro: "",
        cor: ordemServicoForm.cor,
        escala: ordemServicoForm.escala,
        elemento_arcada: ordemServicoForm.elementoArcada,
        carga_imediata: ordemServicoForm.cargaImediata,
        retorno_solicitado: ordemServicoForm.retornoSolicitado,
        observacao: ordemServicoForm.observacao,
        etapas
      });
      setOrdensServico((atual) => [ordem, ...atual]);
      redefinirOrdemServicoForm("");
      setFeedback("Ordem de serviço salva.");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao salvar ordem de serviço.");
    } finally {
      setSalvandoOrdemServico(false);
    }
  }

  function excluirProcedimentoOrcamento(procedimentoId: number) {
    setProcedimentosOrcamento((atual) => atual.map((item) => {
      if (item.id !== procedimentoId) return item;
      const restaurar = item.regioes.length > 0 && item.regioes.every((regiao) => !regiao.ativo);
      return {
        ...item,
        expandido: restaurar,
        regioes: item.regioes.map((regiao) => ({ ...regiao, ativo: restaurar }))
      };
    }));
    setFeedback("O procedimento foi retirado do total, mas continuará visível no orçamento como histórico.");
  }

  function editarProcedimentoOrcamento(procedimentoId: number) {
    const item = procedimentosOrcamento.find((procedimento) => procedimento.id === procedimentoId);
    if (!item) return;
    const catalogo = procedimentosCatalogo.find((procedimento) => procedimento.nome === item.nome) ?? {
      id: item.id,
      nome: item.nome,
      valor: item.regioes[0]?.valor || 0,
      categoria: "Personalizado"
    };

    setProcedimentoSelecionado(catalogo);
    setOrcamentoDraft((atual) => ({
      ...atual,
      termoProcedimento: "",
      profissional: item.profissional,
      denticao: item.denticao,
      valorUnitario: formatarMoeda(item.regioes[0]?.valor || 0),
      regiaoInput: "",
      regioesSelecionadas: ordenarRegioes(item.denticao, item.regioes.map((regiao) => regiao.nome))
    }));
    setProcedimentosOrcamento((atual) => atual.filter((procedimento) => procedimento.id !== procedimentoId));
  }

  function alternarTodasRegioes(procedimentoId: number) {
    setProcedimentosOrcamento((atual) => atual.map((item) => {
      if (item.id !== procedimentoId) return item;
      const ativar = item.regioes.some((regiao) => !regiao.ativo);
      return {
        ...item,
        regioes: item.regioes.map((regiao) => ({ ...regiao, ativo: ativar }))
      };
    }));
  }

  function adicionarProcedimentoAoOrcamento() {
    if (!procedimentoSelecionado) return;
    const valor = parseMoeda(orcamentoDraft.valorUnitario || procedimentoSelecionado.valor || 0);
    const regioes = orcamentoDraft.regioesSelecionadas.length
      ? orcamentoDraft.regioesSelecionadas
      : (normalizarRegiao(orcamentoDraft.regiaoInput) ? [normalizarRegiao(orcamentoDraft.regiaoInput)] : []);
    if (!regioes.length) return;
    setProcedimentosOrcamento((atual) => [
      ...atual,
      {
        id: Date.now(),
        nome: procedimentoSelecionado.nome,
        profissional: orcamentoDraft.profissional,
        denticao: orcamentoDraft.denticao,
        tabela: orcamentoDraft.tabela,
        clinica: orcamentoDraft.clinica,
        criadoPor: orcamentoDraft.criadoPor,
        expandido: true,
        regioes: regioes.map((regiao, index) => ({
          id: Date.now() + index + 1,
          nome: regiao,
          valor,
          ativo: true,
          faces: [...FACES_PADRAO]
        }))
      }
    ]);
    setProcedimentoSelecionado(null);
    setOrcamentoDraft((atual) => ({
      ...atual,
      termoProcedimento: "",
      valorUnitario: "",
      regiaoInput: "",
      regioesSelecionadas: []
    }));
  }

  async function salvarOrcamentoPaciente() {
    if (!pacienteAtivoId) return;
    const itens = procedimentosOrcamento
      .map((item) => ({
        procedimento: item.nome,
        profissional: item.profissional,
        denticao: item.denticao,
        valor_unitario: item.regioes[0]?.valor || 0,
        regioes: item.regioes.map((regiao) => ({
          regiao: regiao.nome,
          dente: /^\d+$/.test(regiao.nome) ? Number(regiao.nome) : null,
          valor: regiao.valor,
          ativo: regiao.ativo,
          faces: regiao.faces
        }))
      }));

    if (!itens.some((item) => item.regioes.some((regiao) => regiao.ativo))) {
      setErro("Adicione ao menos um procedimento com dentes/regiões ativos.");
      return;
    }
    if (!orcamentoDraft.dataRetornoCrm) {
      setErro("Informe a data de retorno do CRM para este orçamento.");
      return;
    }
    const linhasPagamentoAtivas = planoPagamento.linhas.filter((linha) => Number(linha.valor || 0) > 0);
    if (!linhasPagamentoAtivas.length) {
      setErro("Informe ao menos uma forma de pagamento com valor maior que zero.");
      return;
    }
    if (linhasPagamentoAtivas.some((linha) => !linha.data)) {
      setErro("Informe a data de cada pagamento. As datas serão replicadas no contrato e no financeiro.");
      return;
    }
    const totalPlanoPagamento = linhasPagamentoAtivas.reduce((total, linha) => total + Number(linha.valor || 0), 0);
    if (Math.abs(arredondarCentavos(totalPlanoPagamento) - arredondarCentavos(totalOrcamentoFinal)) > 0) {
      setErro(`A soma das formas de pagamento (${formatarMoeda(totalPlanoPagamento)}) precisa ser igual ao total do orçamento (${formatarMoeda(totalOrcamentoFinal)}).`);
      return;
    }

    setSalvandoOrcamento(true);
    setErro(null);
    try {
      const payload: OrcamentoPacientePayload = {
        clinica: orcamentoDraft.clinica,
        criado_por: orcamentoDraft.criadoPor,
        data: orcamentoDraft.data,
        data_retorno_crm: orcamentoDraft.dataRetornoCrm,
        observacoes: orcamentoDraft.observacoes,
        nova_observacao: novaObservacaoOrcamento,
        tabela: orcamentoDraft.tabela,
        desconto_percentual: descontoPercentualAplicado,
        desconto_valor: descontoValorAplicado,
        valor_contratado: valorContratadoAplicado,
        validade_orcamento: descontoOrcamento.validade,
        forma_pagamento: resumoFormaPagamento(planoPagamento),
        parcelas: planoPagamento.parcelas,
        entrada: planoPagamento.entrada,
        nf_solicitada: orcamentoDraft.nfSolicitada ? orcamentoDraft.nfSolicitada === "SIM" : null,
        plano_pagamento: planoPagamentoParaApi(planoPagamento),
        itens
      };
      const resposta = orcamentoEditandoId
        ? await atualizarOrcamentoPacienteApi(pacienteAtivoId, orcamentoEditandoId, payload)
        : await criarOrcamentoPacienteApi(pacienteAtivoId, payload);
      setFeedback(orcamentoEditandoId
        ? "Nova versão salva. A versão anterior continua disponível em Documentos."
        : "Orçamento salvo com sucesso.");
      setModalOrcamentoAberto(false);
      setModoComercial("contrato");
      setOrcamentoAtivoId(resposta.contrato_id);
      setOrcamentoEditandoId(resposta.contrato_id);
      setOrcamentoStatusAtual((atual) => (orcamentoEditandoId ? atual : "EM_ABERTO"));
      await carregarFicha(pacienteAtivoId);
      await carregarOrcamentoNoEstado(resposta.contrato_id);
      setNovaObservacaoOrcamento("");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao salvar orçamento.");
    } finally {
      setSalvandoOrcamento(false);
    }
  }

  async function salvarAtalhoCrmOrcamento() {
    if (!orcamentoAtivoId) return;
    const observacao = crmAtalhoObservacao.trim();
    if (!observacao) {
      setErro("Escreva a observação do CRM para salvar o retorno deste orçamento.");
      return;
    }
    if (!["desistente", "convertido"].includes(normalizarTextoComparacao(crmAtalhoStatus || "")) && !orcamentoDraft.dataRetornoCrm) {
      setErro("Informe a data de retorno do CRM para continuar o acompanhamento.");
      return;
    }
    setSalvandoCrmAtalho(true);
    setErro(null);
    try {
      await atualizarCrmResgateApi(orcamentoAtivoId, {
        status: crmAtalhoStatus || "Ligar novamente",
        observacao,
        proximo_contato: ["desistente", "convertido"].includes(normalizarTextoComparacao(crmAtalhoStatus || "")) ? "" : orcamentoDraft.dataRetornoCrm,
      });
      await carregarOrcamentoNoEstado(orcamentoAtivoId);
      setCrmAtalhoObservacao("");
      setFeedback("CRM do orçamento salvo.");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao salvar o CRM do orçamento.");
    } finally {
      setSalvandoCrmAtalho(false);
    }
  }

  async function aprovarOrcamento(contratoId: number, reaprovacao?: { tipo: "ALTERACAO" | "NOVA" | "ACRESCIMO"; valorAcrescimo?: number }, nfSolicitada?: boolean) {
    if (!pacienteAtivoId) return;
    if (!usuarioPodeEditarOrcamento) {
      setErro("Você só pode visualizar orçamentos. É necessária permissão de edição em Financeiro/Orçamentos.");
      return;
    }
    if (!usuarioPodeAprovarOrcamentoComPermissao) {
      setErro("Somente Juliana e Eliane com permissão de edição em Financeiro/Orçamentos podem aprovar orçamentos.");
      return;
    }
    const contrato = ficha?.contratos.find((item) => item.id === contratoId);
    if (contrato?.jaFoiAprovado && !reaprovacao) {
      setReaprovarOrcamentoId(contratoId);
      setNfAprovacao("");
      setTipoReaprovacao("ALTERACAO");
      setValorAcrescimoReaprovacao("");
      return;
    }
    if (nfSolicitada === undefined) {
      setAprovarOrcamentoId(contratoId);
      setNfAprovacao("");
      return;
    }
    try {
      setAlterandoStatusOrcamentoId(contratoId);
      await alterarStatusOrcamentoPacienteApi(pacienteAtivoId, contratoId, "APROVADO", undefined, reaprovacao, nfSolicitada);
      setAprovarOrcamentoId(null);
      setReaprovarOrcamentoId(null);
      setFeedback(reaprovacao?.tipo === "ALTERACAO" ? "Orçamento reaprovado como alteração contratual, sem entrar nas vendas ou comissões." : reaprovacao?.tipo === "ACRESCIMO" ? "Acréscimo aprovado e contabilizado somente pelo valor informado." : "Orçamento aprovado como nova venda.");
      await carregarFicha(pacienteAtivoId);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao aprovar orçamento.");
    } finally {
      setAlterandoStatusOrcamentoId(null);
    }
  }

  async function confirmarReaprovacao() {
    if (!reaprovarOrcamentoId) return;
    const valorAcrescimo = parseMoeda(valorAcrescimoReaprovacao);
    if (tipoReaprovacao === "ACRESCIMO" && valorAcrescimo <= 0) {
      setErro("Informe o valor do acréscimo para continuar.");
      return;
    }
    if (!nfAprovacao) {
      setErro("Informe se este contrato precisa de NF.");
      return;
    }
    await aprovarOrcamento(reaprovarOrcamentoId, { tipo: tipoReaprovacao, valorAcrescimo }, nfAprovacao === "SIM");
  }

  async function desaprovarOrcamento() {
    if (!pacienteAtivoId || !confirmarDesaprovarId) return;
    if (!usuarioPodeEditarOrcamento) {
      setErro("Você só pode visualizar orçamentos. É necessária permissão de edição em Financeiro/Orçamentos.");
      return;
    }
    if (!usuarioPodeAprovarOrcamentoComPermissao) {
      setErro("Somente Juliana e Eliane com permissão de edição em Financeiro/Orçamentos podem reabrir orçamentos.");
      return;
    }
    try {
      setAlterandoStatusOrcamentoId(confirmarDesaprovarId);
      await alterarStatusOrcamentoPacienteApi(pacienteAtivoId, confirmarDesaprovarId, "EM_ABERTO");
      setConfirmarDesaprovarId(null);
      setFeedback("Orçamento desaprovado.");
      await carregarFicha(pacienteAtivoId);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao desaprovar orçamento.");
    } finally {
      setAlterandoStatusOrcamentoId(null);
    }
  }

  async function abrirDistrato(contratoId: number) {
    if (!pacienteAtivoId) return;
    setCarregandoDistrato(true);
    setErro(null);
    try {
      const dados: DistratoPreparacaoApi = await prepararDistratoPacienteApi(pacienteAtivoId, contratoId);
      setDistratoDraft({
        distratoId: dados.distratoId,
        contratoId,
        multaDispensada: dados.multaDispensada == null ? "" : dados.multaDispensada ? "SIM" : "NAO",
        quitacaoSemSaldo: Boolean(dados.quitacaoSemSaldo),
        valorContrato: dados.valorContrato,
        valorPago: dados.valorPago.toFixed(2).replace(".", ","),
        dataDistrato: dados.dataDistrato || dataHojeIso(),
        quantidadeParcelas: String(dados.quantidadeParcelas || 1),
        valorParcela: dados.valorParcela ? dados.valorParcela.toFixed(2).replace(".", ",") : "",
        diaVencimento: dados.diaVencimento ? String(dados.diaVencimento) : "",
        formaPagamento: dados.formaPagamento || "PIX",
        chavePix: dados.chavePix || "",
        dataInicioPagamentos: dados.dataInicioPagamentos || dataHojeIso(),
        pacienteNome: dados.pacienteNome,
        sexo: dados.sexo,
        dataNascimento: dados.dataNascimento,
        cpf: dados.cpf,
        enderecoCompleto: dados.enderecoCompleto,
        menorIdade: dados.menorIdade,
        responsavel: dados.responsavel,
        cpfResponsavel: dados.cpfResponsavel,
        itens: dados.procedimentos.map((item) => {
          const anterior = (dados as DistratoPreparacaoApi & { itensAnteriores?: Array<{ id: number; situacao: DistratoItemDraft["situacao"]; percentual: number }> }).itensAnteriores?.find((registro) => registro.id === item.id);
          return { ...item, situacao: anterior?.situacao || "", percentual: anterior?.percentual ? String(anterior.percentual).replace(".", ",") : "" };
        })
      });
      setModalDistratoAberto(true);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao preparar o distrato.");
    } finally {
      setCarregandoDistrato(false);
    }
  }

  function atualizarItemDistrato(id: number, campo: "situacao" | "percentual", valor: string) {
    setDistratoDraft((atual) => atual ? {
      ...atual,
      itens: atual.itens.map((item) => item.id === id ? { ...item, [campo]: valor } as DistratoItemDraft : item)
    } : atual);
  }

  async function salvarDistrato() {
    if (!pacienteAtivoId || !distratoDraft) return;
    if (!distratoDraft.multaDispensada) {
      setErro("Informe se a multa será dispensada.");
      return;
    }
    const obrigatorios = [distratoDraft.pacienteNome, distratoDraft.dataNascimento, distratoDraft.cpf, distratoDraft.enderecoCompleto, distratoDraft.dataDistrato];
    if (!distratoDraft.quitacaoSemSaldo) obrigatorios.push(distratoDraft.formaPagamento, distratoDraft.dataInicioPagamentos);
    if (obrigatorios.some((valor) => !valor.trim())) {
      setErro("Preencha todos os dados obrigatórios do distrato.");
      return;
    }
    if (distratoDraft.menorIdade && (!distratoDraft.responsavel.trim() || !distratoDraft.cpfResponsavel.trim())) {
      setErro("Informe o nome e o CPF do responsável pelo paciente menor de idade.");
      return;
    }
    if (!distratoDraft.quitacaoSemSaldo && distratoDraft.formaPagamento === "PIX" && !distratoDraft.chavePix.trim()) {
      setErro("Informe a chave PIX do paciente.");
      return;
    }
    const pendente = distratoDraft.itens.find((item) => !item.situacao || (item.situacao === "PARCIAL" && !(Number(item.percentual.replace(",", ".")) > 0 && Number(item.percentual.replace(",", ".")) < 100)));
    if (pendente) {
      setErro(`Classifique corretamente o procedimento ${pendente.procedimento}${pendente.regiao ? ` - ${pendente.regiao}` : ""}.`);
      return;
    }
    setSalvandoDistrato(true);
    setErro(null);
    try {
      const resposta = await criarDistratoPacienteApi(pacienteAtivoId, distratoDraft.contratoId, {
        multa_dispensada: distratoDraft.multaDispensada === "SIM",
        quitacao_sem_saldo: distratoDraft.quitacaoSemSaldo,
        valor_pago: parseMoeda(distratoDraft.valorPago),
        data_distrato: distratoDraft.dataDistrato,
        quantidade_parcelas: Math.max(1, Number(distratoDraft.quantidadeParcelas) || 1),
        valor_parcela: parseMoeda(distratoDraft.valorParcela),
        dia_vencimento: distratoDraft.diaVencimento ? Number(distratoDraft.diaVencimento) : null,
        forma_pagamento: distratoDraft.formaPagamento,
        chave_pix: distratoDraft.formaPagamento === "PIX" ? distratoDraft.chavePix.trim() : "",
        data_inicio_pagamentos: distratoDraft.dataInicioPagamentos,
        paciente_nome: distratoDraft.pacienteNome,
        sexo: distratoDraft.sexo,
        data_nascimento: distratoDraft.dataNascimento,
        cpf: distratoDraft.cpf,
        endereco_completo: distratoDraft.enderecoCompleto,
        menor_idade: distratoDraft.menorIdade,
        responsavel: distratoDraft.responsavel,
        cpf_responsavel: distratoDraft.cpfResponsavel,
        itens: distratoDraft.itens.map((item) => ({
          procedimento_contrato_id: item.id,
          situacao: item.situacao,
          percentual_executado: item.situacao === "INTEGRAL" ? 100 : item.situacao === "PARCIAL" ? Number(item.percentual.replace(",", ".")) : 0
        }))
      });
      setModalDistratoAberto(false);
      setDistratoDraft(null);
      setFeedback(`${distratoDraft.distratoId ? "Nova versão do distrato salva" : "Distrato gerado"}. Valor executado: ${formatarMoeda(resposta.valor_executado)}. Multa: ${formatarMoeda(resposta.valor_multa)}.`);
      await carregarFicha(pacienteAtivoId);
      window.open(urlDocumentoDistratoApi(resposta.documento_url), "_blank", "noopener,noreferrer");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao gerar o distrato.");
    } finally {
      setSalvandoDistrato(false);
    }
  }

  async function excluirOrcamento(contratoId: number, status: string) {
    if (!pacienteAtivoId) return;
    if (!usuarioPodeEditarOrcamento) {
      setErro("Você só pode visualizar orçamentos. É necessária permissão de edição em Financeiro/Orçamentos.");
      return;
    }
    if (["APROVADO", "DISTRATADO"].includes((status || "").toUpperCase())) {
      window.alert(status.toUpperCase() === "DISTRATADO" ? "Um contrato distratado não pode ser excluído." : "Desaprove o orçamento antes de excluir.");
      return;
    }
    const confirmou = window.confirm("Tem certeza que deseja excluir este orçamento? Essa ação não pode ser desfeita.");
    if (!confirmou) return;
    try {
      setExcluindoOrcamentoId(contratoId);
      await excluirOrcamentoPacienteApi(pacienteAtivoId, contratoId);
      if (orcamentoEditandoId === contratoId) {
        setModalOrcamentoAberto(false);
        setOrcamentoEditandoId(null);
        setOrcamentoStatusAtual("EM_ABERTO");
      }
      setFeedback("Orçamento excluído.");
      await carregarFicha(pacienteAtivoId);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao excluir orçamento.");
    } finally {
      setExcluindoOrcamentoId(null);
    }
  }

  const renderListaPacientes = (
    <section className={`patient-directory${busca.trim() ? " patient-directory-floating" : " panel"}`}>
      {!busca.trim() ? (
        <div className="search-actions search-actions-patients">
          <button type="button" className="primary-action" onClick={() => setModalNovoAberto(true)}>
            <Plus size={18} />
            Novo paciente
          </button>
        </div>
      ) : null}

      {carregandoLista && busca.trim() ? (
        <div className="patient-search-dropdown">
          <span className="empty-inline">Carregando pacientes...</span>
        </div>
      ) : !busca.trim() && !pacienteAtivoId ? (
        <article className="patient-search-empty">
          <strong>Digite no campo de busca para localizar um paciente.</strong>
          <span>Pesquise por nome, prontuário, telefone ou CPF.</span>
        </article>
      ) : busca.trim() ? (
        <div className="patient-search-dropdown">
          {pacientes.length ? pacientes.map((paciente) => (
            <button
              key={paciente.id}
              type="button"
              className={`patient-list-row patient-list-row-compact${paciente.id === pacienteAtivoId ? " active" : ""}`}
              onClick={() => {
                setPacienteAtivoId(paciente.id);
                onLimparBusca?.();
              }}
            >
              <div className="patient-list-main">
                <strong>{paciente.nome}</strong>
                <span>Prontuário {paciente.prontuario || "Sem prontuário"}</span>
              </div>
              <span>{paciente.telefone || "Telefone não informado"}</span>
              <span>{paciente.dataNascimento || "Nascimento não informado"}</span>
            </button>
          )) : <span className="empty-inline">Nenhum paciente encontrado para essa busca.</span>}
        </div>
      ) : null}
    </section>
  );

  const renderFichaPaciente = pacienteDetalhe ? (
    <section className="patient-detail-shell">
      <article className="patient-hero">
        <div className="patient-hero-left">
          <button type="button" className="patient-big-avatar patient-big-avatar-button" onClick={() => inputFotoPacienteRef.current?.click()}>
            {pacienteDetalhe.fotoUrl && !fotoErro ? (
              <img src={fotoPacienteSrc} alt={pacienteDetalhe.nome} onError={() => setFotoErro(true)} />
            ) : (
              iniciais(pacienteDetalhe.nome)
            )}
          </button>
          <input
            ref={inputFotoPacienteRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="patient-photo-input"
            onChange={enviarFotoPaciente}
          />
          <div className="patient-hero-copy">
            <span className="panel-kicker">Paciente</span>
            <h2>{pacienteDetalhe.nome}</h2>
            <span className="patient-status">{pacienteDetalhe.tratamentoSuspenso ? "Tratamento suspenso" : "Ativo"}</span>
            <div className="patient-hero-meta">
              <span><Phone size={15} /> {pacienteDetalhe.telefone || "Telefone não informado"}</span>
              <span><Mail size={15} /> {pacienteDetalhe.email || "E-mail não informado"}</span>
              <span>Prontuário {pacienteDetalhe.prontuario || "Sem prontuário"}</span>
            </div>
          </div>
        </div>

        <div className="patient-hero-actions">
          <button type="button" className="icon-action" onClick={() => inputFotoPacienteRef.current?.click()} disabled={enviandoFoto}>
            <IdCard size={18} />
            {enviandoFoto ? "Enviando foto..." : "Foto"}
          </button>
          <button type="button" className="icon-action" onClick={() => setAbaPrincipal("Cadastro")}>
            <Pencil size={18} />
            Editar
          </button>
          {usuarioPodeVerValoresFinanceiros ? (
            <button type="button" className="icon-action" onClick={() => setAbaPrincipal("Financeiro")}>
              <Wallet size={18} />
              Financeiro
            </button>
          ) : null}
          {usuarioPodeSuspenderTratamento ? (
            <button
              type="button"
              className="icon-action"
              onClick={() => void alternarSuspensaoTratamentoPaciente(!Boolean(pacienteDetalhe.tratamentoSuspenso))}
            >
              <Ban size={18} />
              {pacienteDetalhe.tratamentoSuspenso ? "Liberar" : "Suspender"}
            </button>
          ) : null}
        </div>
      </article>

      <div className="patient-layout-grid">
        <aside className="patient-summary-column">
          <article className="panel summary-card">
            <div className="summary-card-title">Dados rápidos</div>
            <div className="summary-card-body">
              <div><span>CPF</span><strong>{pacienteDetalhe.cpf || "Não informado"}</strong></div>
              <div><span>RG</span><strong>{pacienteDetalhe.rg || "Não informado"}</strong></div>
              <div><span>Nascimento</span><strong>{pacienteDetalhe.dataNascimento || "Não informado"}</strong></div>
              <div><span>Estado civil</span><strong>{pacienteDetalhe.estadoCivil || "Não informado"}</strong></div>
            </div>
          </article>

          <article className="panel summary-card">
            <div className="summary-card-title">Próximo agendamento</div>
            {ficha?.proximoAgendamento ? (
              <div className="summary-card-body">
                <div><span>Data</span><strong>{ficha.proximoAgendamento.data || "-"}</strong></div>
                <div><span>Horário</span><strong>{ficha.proximoAgendamento.horario || "-"}</strong></div>
                <div><span>Profissional</span><strong>{ficha.proximoAgendamento.profissional || "-"}</strong></div>
              </div>
            ) : (
              <span className="empty-inline">Sem agendamento futuro.</span>
            )}
          </article>

          <article className="panel summary-card">
            <div className="summary-card-title">Tratamento</div>
            <div className="summary-card-body">
              <div><span>Status</span><strong>{pacienteDetalhe.tratamentoSuspenso ? "Suspenso" : "Liberado"}</strong></div>
              <div><span>Por</span><strong>{pacienteDetalhe.tratamentoSuspensoPor || "-"}</strong></div>
              <div><span>Obs.</span><strong>{pacienteDetalhe.tratamentoSuspensoObservacao || "-"}</strong></div>
            </div>
            {usuarioPodeSuspenderTratamento ? (
              <div className="summary-card-actions">
                <button
                  type="button"
                  className="ghost-action compact"
                  onClick={() => void alternarSuspensaoTratamentoPaciente(!Boolean(pacienteDetalhe.tratamentoSuspenso))}
                >
                  {pacienteDetalhe.tratamentoSuspenso ? "Liberar tratamento" : "Suspender tratamento"}
                </button>
              </div>
            ) : null}
          </article>

          <article className={`panel summary-card finance-alert ${resumoFinanceiroIndicador(ficha?.financeiro.indicador)}`}>
            <div className="summary-card-title">Alerta financeiro</div>
            <div className="summary-card-body">
              {usuarioPodeVerValoresFinanceiros ? (
                <>
                  <div><span>Indicador</span><strong>{ficha?.financeiro.indicador || "Sem vínculo"}</strong></div>
                  <div><span>Total em aberto</span><strong>{ficha?.financeiro.emAberto || "R$ 0,00"}</strong></div>
                  <div><span>Atrasado</span><strong>{ficha?.financeiro.atrasado || "R$ 0,00"}</strong></div>
                </>
              ) : (
                <div>
                  <span>Situação financeira</span>
                  <strong>{existemValoresEmAberto ? "Existem valores em aberto" : "Não existem valores em aberto"}</strong>
                </div>
              )}
            </div>
          </article>
        </aside>

        <section className="patient-content-column">
          <article className="panel patient-tabs-panel">
            <div className="tab-group">
              <div className="tab-shell tab-shell-primary">
                {ABAS_PRINCIPAIS.filter(
                  (aba) => usuarioPodeVerValoresFinanceiros || (aba.key !== "Financeiro" && aba.key !== "Comercial")
                ).map((aba) => (
                  <button
                    key={aba.key}
                    type="button"
                    className={`segmented-tab segmented-tab-primary${abaPrincipal === aba.key ? " active" : ""}`}
                    onClick={() => setAbaPrincipal(aba.key)}
                  >
                    {aba.label}
                  </button>
                ))}
              </div>
            </div>

            {acessoAbaAtual > 0 && abaPrincipal === "Cadastro" ? (
              <div className="form-panel">
                <div className="form-section-grid">
                  <div className="form-block">
                    <h3>Dados principais</h3>
                    <div className="form-grid two">
                      <label><span>Nome *</span><input value={editForm.nome} onChange={(e) => setEditForm({ ...editForm, nome: e.target.value })} /></label>
                      <label><span>Apelido</span><input value={editForm.apelido} onChange={(e) => setEditForm({ ...editForm, apelido: e.target.value })} /></label>
                      <label>
                        <span>Sexo</span>
                        <select value={editForm.sexo} onChange={(e) => setEditForm({ ...editForm, sexo: e.target.value })}>
                          <option value="">Selecionar</option>
                          {OPCOES_SEXO.map((opcao) => (
                            <option key={opcao} value={opcao}>
                              {opcao}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label><span>Nascimento</span><input value={editForm.dataNascimento} onChange={(e) => setEditForm(atualizarNascimentoPaciente(editForm, e.target.value))} /></label>
                      <label><span>Menor de idade</span><input type="checkbox" checked={editForm.menorIdade} onChange={(e) => setEditForm(e.target.checked ? { ...editForm, menorIdade: true } : limparCamposResponsavel({ ...editForm, menorIdade: false }))} /></label>
                    </div>
                  </div>

                  <div className="form-block">
                    <h3>Contato</h3>
                    <div className="form-grid two">
                      <label className="highlight-field"><span>Telefone *</span><input value={editForm.telefone} onChange={(e) => setEditForm({ ...editForm, telefone: e.target.value })} /></label>
                      <label><span>E-mail</span><input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} /></label>
                      <label><span>CEP</span><input value={editForm.cep} onChange={(e) => setEditForm({ ...editForm, cep: e.target.value })} /></label>
                      <label><span>Endereço</span><input value={editForm.endereco} onChange={(e) => setEditForm({ ...editForm, endereco: e.target.value })} /></label>
                      <label><span>Número</span><input value={editForm.numero} onChange={(e) => setEditForm({ ...editForm, numero: e.target.value })} /></label>
                      <label><span>Bairro</span><input value={editForm.bairro} onChange={(e) => setEditForm({ ...editForm, bairro: e.target.value })} /></label>
                      <label><span>Cidade</span><input value={editForm.cidade} onChange={(e) => setEditForm({ ...editForm, cidade: e.target.value })} /></label>
                      <label><span>Estado</span><input value={editForm.estado} onChange={(e) => setEditForm({ ...editForm, estado: e.target.value })} /></label>
                    </div>
                  </div>

                  <div className="form-block">
                    <h3>Documentos</h3>
                    <div className="form-grid two">
                      <label><span>Prontuário</span><input value={editForm.prontuario} onChange={(e) => setEditForm({ ...editForm, prontuario: e.target.value })} /></label>
                      <label><span>CPF</span><input value={editForm.cpf} onChange={(e) => setEditForm({ ...editForm, cpf: formatarCpfInput(e.target.value) })} /></label>
                      <label><span>RG</span><input value={editForm.rg} onChange={(e) => setEditForm({ ...editForm, rg: formatarRgInput(e.target.value) })} /></label>
                      <label><span>Estado civil</span><input value={editForm.estadoCivil} onChange={(e) => setEditForm({ ...editForm, estadoCivil: e.target.value })} /></label>
                    </div>
                  </div>

                  <div className="form-block">
                    <h3>Complementar</h3>
                    <div className="form-grid two">
                      <label><span>Responsável</span><input value={editForm.responsavel} onChange={(e) => setEditForm({ ...editForm, responsavel: e.target.value })} /></label>
                      <label><span>CPF do responsável</span><input value={editForm.cpfResponsavel} onChange={(e) => setEditForm({ ...editForm, cpfResponsavel: formatarCpfInput(e.target.value) })} /></label>
                      <label className="full"><span>Observações</span><textarea rows={5} value={editForm.observacoes} onChange={(e) => setEditForm({ ...editForm, observacoes: e.target.value })} /></label>
                    </div>
                  </div>
                </div>

                <div className="sticky-actions">
                  <button type="button" className="ghost-action" onClick={() => setEditForm(mapPacienteParaForm(pacienteDetalhe))}>
                    Cancelar
                  </button>
                  {usuarioPodeSuspenderTratamento ? (
                    <button
                      type="button"
                      className="ghost-action"
                      onClick={() => void alternarSuspensaoTratamentoPaciente(!Boolean(pacienteDetalhe.tratamentoSuspenso))}
                    >
                      {pacienteDetalhe.tratamentoSuspenso ? "Liberar tratamento" : "Suspender tratamento"}
                    </button>
                  ) : null}
                  <button type="button" className="primary-action" onClick={() => void salvarEdicaoPaciente()} disabled={salvandoEdicao}>
                    {salvandoEdicao ? "Salvando..." : "Salvar paciente"}
                  </button>
                </div>
              </div>
            ) : null}

            {acessoAbaAtual > 0 && abaPrincipal === "Financeiro" ? (
              renderFinanceiroSection()
            ) : null}

            {acessoAbaAtual > 0 && abaPrincipal === "Agendamentos" ? (
              <div className="schedule-list">
                {ficha?.agendamentos.length ? ficha.agendamentos.map((item) => (
                  <button type="button" className="schedule-item" key={item.id}>
                    <div className="schedule-item-main">
                      <strong>{item.procedimento || "Agendamento"}</strong>
                      <span>{item.profissional || "Profissional não informado"}</span>
                    </div>
                    <div className="finance-card-right">
                      <strong>{item.data || "-"}</strong>
                      <span>{item.horario || "-"}</span>
                    </div>
                    <span className={`finance-status ${(item.status || "agendado").toLowerCase().replace(/\s+/g, "-")}`}>
                      {item.status || "Agendado"}
                    </span>
                  </button>
                )) : <span className="empty-inline">Sem histórico de agendamentos.</span>}
              </div>
            ) : null}

            {acessoAbaAtual > 0 && abaPrincipal === "Clínico" ? (
              <div className="tab-group">
                <span className="tab-group-title">Clínico</span>
                <div className="tab-shell">
                  {(["Plano e ficha clínica", "Odontograma"] as AbaClinica[]).map((aba) => (
                    <button
                      key={aba}
                      type="button"
                      className={`segmented-tab${abaClinica === aba ? " active" : ""}`}
                      onClick={() => setAbaClinica(aba)}
                    >
                      {aba}
                    </button>
                  ))}
                </div>

                {abaClinica === "Plano e ficha clínica" ? (
                  renderPlanoTratamento()
                ) : null}

                {abaClinica === "Odontograma" ? renderOdontogramaClinico() : null}

              </div>
            ) : null}

            {acessoAbaAtual > 0 && abaPrincipal === "Documentos" ? (
              <div className="tab-group">
                <span className="tab-group-title">Documentos</span>
                <div className="tab-shell">
                  {(["Documentos", "Exames", "Recibos"] as AbaDocumentos[])
                    .filter((aba) => usuarioPodeVerValoresFinanceiros || aba !== "Recibos")
                    .map((aba) => (
                    <button
                      key={aba}
                      type="button"
                      className={`segmented-tab${abaDocumentos === aba ? " active" : ""}`}
                      onClick={() => setAbaDocumentos(aba)}
                    >
                      {aba}
                    </button>
                  ))}
                </div>

                {abaDocumentos === "Documentos" ? (
                  <div className="doc-grid">
                    {ficha?.documentos.length ? ficha.documentos.map((arquivo) => (
                      <article
                        key={arquivo.caminho}
                        className="doc-card"
                        onClick={() => pacienteAtivoId ? abrirArquivo(urlDocumentoPaciente(pacienteAtivoId, arquivo.nome, arquivo.extensao === ".docx")) : undefined}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if ((event.key === "Enter" || event.key === " ") && pacienteAtivoId) {
                            event.preventDefault();
                            abrirArquivo(urlDocumentoPaciente(pacienteAtivoId, arquivo.nome, arquivo.extensao === ".docx"));
                          }
                        }}
                      >
                        <FileText size={18} />
                        <div>
                          <strong>{formatarArquivo(arquivo)}</strong>
                          <span>{arquivo.modificadoEm || "Arquivo local"}</span>
                        </div>
                      </article>
                    )) : <span className="empty-inline">Sem documentos encontrados.</span>}
                  </div>
                ) : null}

                {abaDocumentos === "Exames" ? (
                  <div className="exam-grid">
                    {ficha?.exames.length ? ficha.exames.map((arquivo) => (
                      <article
                        key={arquivo.caminho}
                        className="exam-card"
                        onClick={() => pacienteAtivoId ? abrirArquivo(urlExamePaciente(pacienteAtivoId, arquivo.nome)) : undefined}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if ((event.key === "Enter" || event.key === " ") && pacienteAtivoId) {
                            event.preventDefault();
                            abrirArquivo(urlExamePaciente(pacienteAtivoId, arquivo.nome));
                          }
                        }}
                      >
                        <div className="exam-preview">EXAME</div>
                        <div>
                          <strong>{formatarArquivo(arquivo)}</strong>
                          <span>{arquivo.modificadoEm || "Arquivo local"}</span>
                        </div>
                      </article>
                    )) : <span className="empty-inline">Sem exames encontrados.</span>}
                  </div>
                ) : null}

                {usuarioPodeVerValoresFinanceiros && abaDocumentos === "Recibos" ? (
                  <div className="finance-list">
                    {ficha?.recibos.length ? ficha.recibos.map((item) => (
                      <div className="finance-card" key={item.id}>
                        <div className="schedule-item-main">
                          <strong>{item.parcela ? `Recibo parcela ${item.parcela}` : "Recibo"}</strong>
                          <span>{item.dataPagamento || "Sem data de pagamento"}</span>
                        </div>
                        <div className="finance-card-right">
                          <strong>{item.valor}</strong>
                          <span>{item.formaPagamento || "Forma não informada"}</span>
                        </div>
                        <span className="finance-status pago">{item.status || "Pago"}</span>
                        {pacienteAtivoId && item.formaPagamento === "DINHEIRO" ? (
                          <div className="users-template-actions">
                            <button type="button" className="ghost-action" onClick={() => abrirArquivo(urlReciboPaciente(pacienteAtivoId, item.id))}>
                              Abrir recibo
                            </button>
                          </div>
                        ) : null}
                      </div>
                    )) : <span className="empty-inline">Sem recibos para exibir.</span>}
                  </div>
                ) : null}
              </div>
            ) : null}

            {acessoAbaAtual > 0 && abaPrincipal === "Ordem de serviço" ? (
              renderOrdemServico()
            ) : null}

            {acessoAbaAtual > 0 && abaPrincipal === "Comercial" ? (
              <div className="commercial-shell">
                <div className="commercial-toolbar">
                  <div>
                    <span className="panel-kicker">Orçamentos</span>
                    <h3>Orçamentos do paciente</h3>
                  </div>
                  <button type="button" className="primary-action" onClick={abrirNovoOrcamento} disabled={!usuarioPodeEditarOrcamento}>
                    <Plus size={18} />
                    Novo orçamento
                  </button>
                </div>

                {renderCalculadoraFinanceiraOrcamento()}

                <div className="budget-grid">
                  {ficha?.contratos.length ? ficha.contratos.map((contrato) => (
                    <article key={contrato.id} className="budget-card">
                      <div className="budget-card-top">
                        <strong>Contrato #{contrato.id}</strong>
                        <span>{contrato.formaPagamento || "Forma não informada"}</span>
                      </div>
                      <div className="budget-value">{contrato.valorTotal}</div>
                      <div className="budget-footer">
                        <span>{contrato.dataCriacao || "Sem data"}</span>
                        <button
                          type="button"
                          className="ghost-action"
                          onClick={() => abrirOrcamentoExistente(contrato.id)}
                        >
                          Abrir
                        </button>
                      </div>
                    </article>
                  )) : <span className="empty-inline">Sem contratos vinculados.</span>}
                </div>
              </div>
            ) : null}
          </article>
        </section>
      </div>
    </section>
  ) : null;

  const contratoAtivoResumo = ficha?.contratos.find((contrato) => contrato.id === orcamentoAtivoId) || null;

  const renderFichaPacienteNova = pacienteDetalhe ? (
    <section className="patient-detail-shell patient-detail-shell-clean">
      <article className="patient-record-shell">
        <div className="patient-record-topbar">
          <div className="patient-record-tabs">
            <div className="patient-record-tabs-scroll">
              {abasFichaTopo.map((aba) => {
                const ativo =
                  abaPrincipal === aba.principal &&
                  (aba.principal === "Clínico" ? true : (aba.clinica ? abaClinica === aba.clinica : true)) &&
                  (aba.principal === "Documentos" ? true : (aba.documentos ? abaDocumentos === aba.documentos : true));
                return (
                  <button
                    key={aba.label}
                    type="button"
                    className={`patient-record-tab${ativo ? " active" : ""}`}
                    onClick={() => {
                      setAbaPrincipal(aba.principal);
                      if (aba.clinica) setAbaClinica(aba.clinica);
                      if (aba.documentos) setAbaDocumentos(aba.documentos);
                    }}
                  >
                    {aba.label}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            className="icon-action patient-finalizar-action"
            onClick={() => void enviarPacienteFinalizadoParaCrm()}
            disabled={salvandoCrmFinalizado}
          >
            <Plus size={18} />
            {salvandoCrmFinalizado
              ? ficha?.crm?.finalizado
                ? "Reativando..."
                : "Enviando ao CRM..."
              : ficha?.crm?.finalizado
                ? "Reativar paciente"
                : "Marcar como finalizado"}
          </button>
          <button
            type="button"
            className="icon-action patient-finalizar-action"
            onClick={() => void enviarPacienteCanceladoParaCrm()}
            disabled={salvandoCrmFinalizado}
          >
            <X size={18} />
            {salvandoCrmFinalizado
              ? ficha?.crm?.cancelado
                ? "Removendo..."
                : "Enviando ao CRM..."
              : ficha?.crm?.cancelado
                ? "Remover de cancelados"
                : "Marcar como cancelado"}
          </button>
        </div>

        <div className="patient-record-body">
          {acessoAbaAtual <= 0 ? (
            <article className="panel patient-record-fallback">
              <h3>Sem acesso a esta aba</h3>
              <p>As permissões deste usuário não permitem visualizar este conteúdo.</p>
            </article>
          ) : null}
          {acessoAbaAtual > 0 && abaPrincipal === "Cadastro" ? (
            <div className="patient-cadastro-layout">
              <aside className="patient-cadastro-sidebar">
                {SECOES_CADASTRO.map((secao) => (
                  <button
                    key={secao.key}
                    type="button"
                    className={`patient-cadastro-nav${secaoCadastro === secao.key ? " active" : ""}`}
                    onClick={() => setSecaoCadastro(secao.key)}
                  >
                    <span className="patient-cadastro-nav-inner">
                      <span className="patient-cadastro-nav-icon" aria-hidden="true">
                        {secao.key === "dados" ? <IdCard size={18} /> : null}
                        {secao.key === "contato" ? <Phone size={18} /> : null}
                        {secao.key === "complementares" ? <FileText size={18} /> : null}
                      </span>
                      <span>{secao.label}</span>
                    </span>
                  </button>
                ))}
              </aside>

              <article className="patient-cadastro-card">
                {secaoCadastro === "dados" ? (
                  <div className="patient-form-section">
                    <div className="patient-form-heading">
                      <span className="patient-form-heading-icon" aria-hidden="true"><IdCard size={18} /></span>
                      <div className="patient-form-title">Dados Cadastrais</div>
                    </div>
                    <div className="patient-photo-upload-row">
                      <button type="button" className="patient-photo-upload" onClick={() => inputFotoPacienteRef.current?.click()} disabled={enviandoFoto}>
                        {pacienteDetalhe?.fotoUrl && !fotoErro ? (
                          <img src={fotoPacienteSrc} alt={pacienteDetalhe.nome} onError={() => setFotoErro(true)} />
                        ) : (
                          <span>{iniciais(editForm.nome || pacienteDetalhe?.nome || "P")}</span>
                        )}
                      </button>
                      <input
                        ref={inputFotoPacienteRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="patient-photo-input"
                        onChange={enviarFotoPaciente}
                      />
                      <div className="patient-photo-upload-copy">
                        <strong>Foto do paciente</strong>
                        <span>Envie uma imagem com fundo limpo para identificação na ficha.</span>
                        {pacienteDetalhe?.tratamentoSuspenso ? (
                          <span>Tratamento suspenso por {pacienteDetalhe.tratamentoSuspensoPor || "usuário autorizado"}.</span>
                        ) : null}
                        {usuarioPodeSuspenderTratamento ? (
                          <div className="patient-photo-upload-actions">
                            <button
                              type="button"
                              className="ghost-action compact"
                              onClick={() => void alternarSuspensaoTratamentoPaciente(!Boolean(pacienteDetalhe?.tratamentoSuspenso))}
                            >
                              {pacienteDetalhe?.tratamentoSuspenso ? "Liberar tratamento" : "Suspender tratamento"}
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <div className="patient-form-grid two">
                      <label className="patient-line-field">
                        <span>Nome</span>
                        <input value={editForm.nome} onChange={(e) => setEditForm({ ...editForm, nome: e.target.value })} />
                      </label>
                      <label className="patient-line-field">
                        <span>Apelido</span>
                        <input value={editForm.apelido} onChange={(e) => setEditForm({ ...editForm, apelido: e.target.value })} />
                      </label>
                      <div className="patient-form-grid two patient-birth-grid">
                        <label className="patient-line-field">
                          <span>Data de Nascimento</span>
                          <input
                            value={editForm.dataNascimento}
                            onChange={(e) => setEditForm({ ...editForm, dataNascimento: formatarDataNascimentoInput(e.target.value) })}
                            placeholder="DD/MM/AAAA"
                          />
                        </label>
                        <label className="patient-line-field">
                          <span>Idade</span>
                          <input value={nascimentoInfo.idade} readOnly />
                        </label>
                      </div>
                      <div className="patient-line-field">
                        <span>Sexo</span>
                        <div className="patient-radio-row">
                          {["Masculino", "Feminino", "Outro"].map((opcao) => (
                            <label key={opcao} className="patient-radio-option">
                              <input
                                type="radio"
                                name="sexo-paciente"
                                checked={editForm.sexo === opcao}
                                onChange={() => setEditForm({ ...editForm, sexo: opcao })}
                              />
                              <span>{opcao}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <label className="patient-line-field">
                        <span>CPF</span>
                        <input value={editForm.cpf} onChange={(e) => setEditForm({ ...editForm, cpf: formatarCpfInput(e.target.value) })} />
                      </label>
                      <label className="patient-line-field">
                        <span>RG</span>
                        <input value={editForm.rg} onChange={(e) => setEditForm({ ...editForm, rg: formatarRgInput(e.target.value) })} />
                      </label>
                      <label className="patient-line-field">
                        <span>Estado Civil</span>
                        <select value={editForm.estadoCivil} onChange={(e) => setEditForm({ ...editForm, estadoCivil: e.target.value })}>
                          {OPCOES_ESTADO_CIVIL.map((opcao) => (
                            <option key={opcao || "vazio"} value={opcao}>
                              {opcao}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="patient-line-field">
                        <span>Como conheceu?</span>
                        <input value={editForm.origem} onChange={(e) => setEditForm({ ...editForm, origem: e.target.value })} />
                      </label>
                      <label className="patient-line-field full">
                        <span>Observações</span>
                        <textarea rows={3} value={editForm.observacoes} onChange={(e) => setEditForm({ ...editForm, observacoes: e.target.value })} />
                      </label>
                    </div>
                  </div>
                ) : null}

                {secaoCadastro === "contato" ? (
                  <div className="patient-form-section">
                    <div className="patient-form-heading">
                      <span className="patient-form-heading-icon" aria-hidden="true"><Phone size={18} /></span>
                      <div className="patient-form-title">Contato</div>
                    </div>
                    <div className="patient-form-grid three">
                      <label className="patient-line-field">
                        <span>Celular</span>
                        <input value={editForm.telefone} onChange={(e) => setEditForm({ ...editForm, telefone: e.target.value })} />
                      </label>
                      <label className="patient-line-field full">
                        <span>Email</span>
                        <input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                      </label>
                    </div>

                    <div className="patient-form-subtitle">Endereço</div>
                    <div className="patient-form-grid three">
                      <label className="patient-line-field">
                        <span>CEP</span>
                        <input value={editForm.cep} onChange={(e) => setEditForm({ ...editForm, cep: e.target.value })} />
                      </label>
                      <label className="patient-line-field">
                        <span>Cidade</span>
                        <input value={editForm.cidade} onChange={(e) => setEditForm({ ...editForm, cidade: e.target.value })} />
                      </label>
                      <label className="patient-line-field">
                        <span>Estado</span>
                        <input value={editForm.estado} onChange={(e) => setEditForm({ ...editForm, estado: e.target.value })} />
                      </label>
                      <label className="patient-line-field full">
                        <span>Endereço</span>
                        <input value={editForm.endereco} onChange={(e) => setEditForm({ ...editForm, endereco: e.target.value })} />
                      </label>
                      <label className="patient-line-field">
                        <span>Número</span>
                        <input value={editForm.numero} onChange={(e) => setEditForm({ ...editForm, numero: e.target.value })} />
                      </label>
                      <label className="patient-line-field">
                        <span>Bairro</span>
                        <input value={editForm.bairro} onChange={(e) => setEditForm({ ...editForm, bairro: e.target.value })} />
                      </label>
                      <label className="patient-line-field">
                        <span>Complemento</span>
                        <input value={editForm.complemento} onChange={(e) => setEditForm({ ...editForm, complemento: e.target.value })} />
                      </label>
                    </div>
                  </div>
                ) : null}

                {secaoCadastro === "complementares" ? (
                  <div className="patient-form-section">
                    <div className="patient-form-heading">
                      <span className="patient-form-heading-icon" aria-hidden="true"><FileText size={18} /></span>
                      <div className="patient-form-title">Dados Complementares</div>
                    </div>
                    <div className="patient-form-grid two">
                      <label className="patient-line-field"><span>Profissão</span><input value={editForm.profissao} onChange={(e) => setEditForm({ ...editForm, profissao: e.target.value })} /></label>
                      <label className="patient-line-field"><span>Núm. Prontuário</span><input value={editForm.prontuario} onChange={(e) => setEditForm({ ...editForm, prontuario: e.target.value })} /></label>
                    </div>

                    <div className="patient-form-subtitle">Representante Legal</div>
                    <div className="patient-form-grid two">
                      <label className="patient-line-field">
                        <span>Nome do Representante Legal</span>
                        <input value={editForm.responsavel} onChange={(e) => setEditForm({ ...editForm, responsavel: e.target.value })} />
                      </label>
                      <label className="patient-line-field">
                        <span>CPF do Representante Legal</span>
                        <input value={editForm.cpfResponsavel} onChange={(e) => setEditForm({ ...editForm, cpfResponsavel: formatarCpfInput(e.target.value) })} />
                      </label>
                    </div>
                  </div>
                ) : null}

                <div className="patient-crm-quick-card">
                  <div className="patient-form-heading">
                    <span className="patient-form-heading-icon" aria-hidden="true"><CalendarDays size={18} /></span>
                    <div className="patient-form-title">CRM e avaliação</div>
                  </div>
                  <p>Agende este lead direto no profissional "Avaliação" e já leve para a etapa de CRM correspondente.</p>
                  <div className="patient-form-grid two">
                    <label className="patient-line-field">
                      <span>Data da avaliação</span>
                      <input
                        type="date"
                        value={agendamentoAvaliacaoEdicao.data}
                        onChange={(e) => setAgendamentoAvaliacaoEdicao((atual) => ({ ...atual, data: e.target.value }))}
                      />
                    </label>
                    <label className="patient-line-field">
                      <span>Hora da avaliação</span>
                      <input
                        type="time"
                        value={agendamentoAvaliacaoEdicao.hora}
                        onChange={(e) => setAgendamentoAvaliacaoEdicao((atual) => ({ ...atual, hora: e.target.value }))}
                      />
                    </label>
                  </div>
                </div>

                <div className="patient-form-actions">
                  <button type="button" className="ghost-action" onClick={() => setEditForm(mapPacienteParaForm(pacienteDetalhe))}>
                    Cancelar
                  </button>
                  {usuarioPodeSuspenderTratamento ? (
                    <button
                      type="button"
                      className="ghost-action"
                      onClick={() => void alternarSuspensaoTratamentoPaciente(!Boolean(pacienteDetalhe.tratamentoSuspenso))}
                    >
                      {pacienteDetalhe.tratamentoSuspenso ? "Liberar tratamento" : "Suspender tratamento"}
                    </button>
                  ) : null}
                  <button type="button" className="ghost-action" onClick={() => void salvarEdicaoPaciente(true)} disabled={salvandoEdicao || agendandoAvaliacao}>
                    {salvandoEdicao && agendandoAvaliacao ? "Agendando..." : "Salvar e agendar avaliação"}
                  </button>
                  <button type="button" className="primary-action" onClick={() => void salvarEdicaoPaciente()} disabled={salvandoEdicao}>
                    {salvandoEdicao ? "Salvando..." : "Salvar paciente"}
                  </button>
                </div>
              </article>
            </div>
          ) : (
            <article className="panel patient-tabs-panel patient-record-fallback">
              {acessoAbaAtual > 0 && abaPrincipal === "Financeiro" ? (
                renderFinanceiroSection()
              ) : null}

              {acessoAbaAtual > 0 && abaPrincipal === "Agendamentos" ? (
                <div className="schedule-list">
                  {ficha?.agendamentos.length ? ficha.agendamentos.map((item) => (
                    <button type="button" className="schedule-item" key={item.id}>
                      <div className="schedule-item-main">
                        <strong>{item.procedimento || "Agendamento"}</strong>
                        <span>{item.profissional || "Profissional não informado"}</span>
                      </div>
                      <div className="finance-card-right">
                        <strong>{item.data || "-"}</strong>
                        <span>{item.horario || "-"}</span>
                      </div>
                      <span className={`finance-status ${(item.status || "agendado").toLowerCase().replace(/\s+/g, "-")}`}>
                        {item.status || "Agendado"}
                      </span>
                    </button>
                  )) : <span className="empty-inline">Sem histórico de agendamentos.</span>}
                </div>
              ) : null}

              {acessoAbaAtual > 0 && abaPrincipal === "Clínico" ? (
                <div className="tab-group">
                  <span className="tab-group-title">Clínico</span>
                  <div className="tab-shell">
                    {(["Plano e ficha clínica", "Odontograma"] as AbaClinica[]).map((aba) => (
                      <button
                        key={aba}
                        type="button"
                        className={`segmented-tab${abaClinica === aba ? " active" : ""}`}
                        onClick={() => setAbaClinica(aba)}
                      >
                        {aba}
                      </button>
                    ))}
                  </div>

                  {abaClinica === "Plano e ficha clínica" ? (
                    renderPlanoTratamento()
                  ) : null}

                  {abaClinica === "Odontograma" ? renderOdontogramaClinico() : null}

                </div>
              ) : null}

              {acessoAbaAtual > 0 && abaPrincipal === "Documentos" ? (
                <div className="tab-group">
                  <span className="tab-group-title">Documentos</span>
                  <div className="tab-shell">
                    {(["Documentos", "Exames", "Recibos"] as AbaDocumentos[])
                      .filter((aba) => usuarioPodeVerValoresFinanceiros || aba !== "Recibos")
                      .map((aba) => (
                      <button
                        key={aba}
                        type="button"
                        className={`segmented-tab${abaDocumentos === aba ? " active" : ""}`}
                        onClick={() => setAbaDocumentos(aba)}
                      >
                        {aba}
                      </button>
                    ))}
                  </div>

                  {abaDocumentos === "Documentos" ? (
                    <div className="documents-pane">
                      <article className="boleto-builder-card">
                        <div className="boleto-builder-header">
                          <div>
                            <strong>Recebimento de boletos</strong>
                            <span>Anexe os prints dos boletos para gerar o documento pronto neste paciente.</span>
                          </div>
                          <button
                            type="button"
                            className="ghost-action"
                            onClick={() => inputBoletosRef.current?.click()}
                            disabled={gerandoRecebimentoBoletos}
                          >
                            Selecionar prints
                          </button>
                        </div>
                        <input
                          ref={inputBoletosRef}
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,image/webp"
                          multiple
                          className="patient-photo-input"
                          onChange={selecionarArquivosBoletos}
                        />
                        {arquivosBoletosSelecionados.length ? (
                          <div className="boleto-upload-list">
                            {arquivosBoletosSelecionados.map((arquivo, indice) => (
                              <div key={`${arquivo.name}-${arquivo.lastModified}-${indice}`} className="boleto-upload-item">
                                <div className="boleto-upload-info">
                                  <strong>{indice + 1}. {arquivo.name}</strong>
                                  <span>{`${Math.max(1, Math.round(arquivo.size / 1024))} KB`}</span>
                                </div>
                                <div className="boleto-upload-actions">
                                  <button type="button" className="icon-action compact" title="Mover para cima" aria-label={`Mover ${arquivo.name} para cima`} onClick={() => moverArquivoBoleto(indice, -1)} disabled={gerandoRecebimentoBoletos || indice === 0}>
                                    <ArrowUp size={16} />
                                  </button>
                                  <button type="button" className="icon-action compact" title="Mover para baixo" aria-label={`Mover ${arquivo.name} para baixo`} onClick={() => moverArquivoBoleto(indice, 1)} disabled={gerandoRecebimentoBoletos || indice === arquivosBoletosSelecionados.length - 1}>
                                    <ArrowDown size={16} />
                                  </button>
                                  <button type="button" className="ghost-action danger compact" onClick={() => removerArquivoBoleto(indice)} disabled={gerandoRecebimentoBoletos}>
                                    Remover
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="empty-inline">Nenhum print selecionado ainda.</span>
                        )}
                        <div className="patient-form-actions">
                          <button
                            type="button"
                            className="primary-action"
                            onClick={() => void gerarRecebimentoBoletos()}
                            disabled={gerandoRecebimentoBoletos || !arquivosBoletosSelecionados.length}
                          >
                            {gerandoRecebimentoBoletos ? "Gerando..." : "Gerar recebimento de boletos"}
                          </button>
                        </div>
                      </article>

                      <div className="doc-grid">
                        {ficha?.documentos.length ? ficha.documentos.map((arquivo) => (
                          <article
                            key={arquivo.caminho}
                            className="doc-card"
                            onClick={() => pacienteAtivoId ? abrirArquivo(urlDocumentoPaciente(pacienteAtivoId, arquivo.nome)) : undefined}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(event) => {
                              if ((event.key === "Enter" || event.key === " ") && pacienteAtivoId) {
                                event.preventDefault();
                                abrirArquivo(urlDocumentoPaciente(pacienteAtivoId, arquivo.nome));
                              }
                            }}
                          >
                            <FileText size={18} />
                            <div>
                              <strong>{formatarArquivo(arquivo)}</strong>
                              <span>{arquivo.modificadoEm || "Arquivo local"}</span>
                            </div>
                          </article>
                        )) : <span className="empty-inline">Sem documentos encontrados.</span>}
                      </div>
                    </div>
                  ) : null}

                  {abaDocumentos === "Exames" ? (
                    <div className="exam-grid">
                      {ficha?.exames.length ? ficha.exames.map((arquivo) => (
                        <article
                          key={arquivo.caminho}
                          className="exam-card"
                          onClick={() => pacienteAtivoId ? abrirArquivo(urlExamePaciente(pacienteAtivoId, arquivo.nome)) : undefined}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(event) => {
                            if ((event.key === "Enter" || event.key === " ") && pacienteAtivoId) {
                              event.preventDefault();
                              abrirArquivo(urlExamePaciente(pacienteAtivoId, arquivo.nome));
                            }
                          }}
                        >
                          <div className="exam-preview">EXAME</div>
                          <div>
                            <strong>{formatarArquivo(arquivo)}</strong>
                            <span>{arquivo.modificadoEm || "Arquivo local"}</span>
                          </div>
                        </article>
                      )) : <span className="empty-inline">Sem exames encontrados.</span>}
                    </div>
                  ) : null}

                  {usuarioPodeVerValoresFinanceiros && abaDocumentos === "Recibos" ? (
                    <div className="finance-list">
                      {ficha?.recibos.length ? ficha.recibos.map((item) => (
                        <div className="finance-card" key={item.id}>
                          <div className="schedule-item-main">
                            <strong>{item.parcela ? `Recibo parcela ${item.parcela}` : "Recibo"}</strong>
                            <span>{item.dataPagamento || "Sem data de pagamento"}</span>
                          </div>
                          <div className="finance-card-right">
                            <strong>{item.valor}</strong>
                            <span>{item.formaPagamento || "Forma não informada"}</span>
                          </div>
                          <span className="finance-status pago">{item.status || "Pago"}</span>
                          {pacienteAtivoId && item.formaPagamento === "DINHEIRO" ? (
                            <div className="users-template-actions">
                              <button type="button" className="ghost-action" onClick={() => abrirArquivo(urlReciboPaciente(pacienteAtivoId, item.id))}>
                                Abrir recibo
                              </button>
                            </div>
                          ) : null}
                        </div>
                      )) : <span className="empty-inline">Sem recibos para exibir.</span>}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {acessoAbaAtual > 0 && abaPrincipal === "Ordem de serviço" ? (
                renderOrdemServico()
              ) : null}

              {acessoAbaAtual > 0 && abaPrincipal === "Comercial" ? (
                <div className="commercial-shell">
                  <div className="commercial-toolbar">
                    <div>
                      <span className="panel-kicker">Orçamentos</span>
                      <h3>Orçamentos do paciente</h3>
                    </div>
                    <div className="commercial-toolbar-actions">
                      <div className="tab-shell tab-shell-secondary">
                        <button
                          type="button"
                          className={`segmented-tab segmented-tab-secondary${modoComercial === "lista" ? " active" : ""}`}
                          onClick={() => {
                            setModoComercial("lista");
                            setOrcamentoAtivoId(null);
                          }}
                        >
                          Orçamentos
                        </button>
                        <button
                          type="button"
                          className={`segmented-tab segmented-tab-secondary${modoComercial === "contrato" ? " active" : ""}`}
                          onClick={() => {
                            if (orcamentoAtivoId) setModoComercial("contrato");
                          }}
                          disabled={!orcamentoAtivoId}
                        >
                          {orcamentoAtivoId ? `Contrato #${orcamentoAtivoId}` : "Contrato"}
                        </button>
                      </div>
                      <button type="button" className="primary-action" onClick={abrirNovoOrcamento} disabled={!usuarioPodeEditarOrcamento}>
                        <Plus size={18} />
                        Novo orçamento
                      </button>
                    </div>
                  </div>

                  {renderCalculadoraFinanceiraOrcamento()}

                  {modoComercial === "contrato" && orcamentoAtivoId ? (
                    <div className="commercial-contract-shell">
                      <div className="commercial-contract-toolbar">
                        <div>
                          <span className="panel-kicker">Contrato</span>
                          <h3>{`Contrato #${orcamentoAtivoId}`}</h3>
                        </div>
                        <div className="commercial-contract-actions">
                          <span className={`budget-status-badge ${orcamentoStatusAtual === "APROVADO" ? "approved" : "open"}`}>
                            {orcamentoStatusAtual === "APROVADO" ? "Aprovado" : "Em Aberto"}
                          </span>
                          <button
                            type="button"
                            className="ghost-action"
                            onClick={() => {
                              setModoComercial("lista");
                              setOrcamentoAtivoId(null);
                            }}
                          >
                            Voltar
                          </button>
                          <button type="button" className="ghost-action" onClick={() => setModalPagamentoAberto(true)}>
                            Alterar vencimentos
                          </button>
                          <button type="button" className="ghost-action" onClick={() => void abrirOrcamentoExistente(orcamentoAtivoId)}>
                            Editar contrato
                          </button>
                          <button type="button" className="primary-action" onClick={salvarOrcamentoPaciente} disabled={salvandoOrcamento}>
                            {salvandoOrcamento ? "Salvando nova versão..." : "Salvar nova versão"}
                          </button>
                        </div>
                      </div>

                      <div className="commercial-contract-grid">
                        <article className="panel commercial-contract-card">
                          <div className="form-grid three">
                            <label>
                              <span>Clínica</span>
                              <select value={orcamentoDraft.clinica} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, clinica: e.target.value })}>
                                {CLINICAS_ORCAMENTO.map((item) => <option key={item} value={item}>{item}</option>)}
                              </select>
                            </label>
                            <label>
                              <span>Criado por</span>
                              <select value={orcamentoDraft.criadoPor} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, criadoPor: e.target.value })}>
                                {CRIADORES_ORCAMENTO.map((item) => <option key={item} value={item}>{item}</option>)}
                              </select>
                            </label>
                            <label>
                              <span>Data</span>
                              <input type="date" value={orcamentoDraft.data} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, data: e.target.value })} />
                            </label>
                            <label>
                              <span>Retorno CRM</span>
                              <input type="date" value={orcamentoDraft.dataRetornoCrm} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, dataRetornoCrm: e.target.value })} />
                            </label>
                            <label>
                              <span>NF (opcional até a aprovação)</span>
                              <select value={orcamentoDraft.nfSolicitada} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, nfSolicitada: e.target.value as "" | "SIM" | "NAO" })}>
                                <option value="">Selecione</option>
                                <option value="SIM">Sim</option>
                                <option value="NAO">Não</option>
                              </select>
                            </label>
                            <label>
                              <span>Validade</span>
                              <input type="date" value={descontoOrcamento.validade} onChange={(e) => setDescontoOrcamento((atual) => ({ ...atual, validade: e.target.value }))} />
                            </label>
                            <label>
                              <span>Tabela</span>
                              <select value={orcamentoDraft.tabela} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, tabela: e.target.value })}>
                                {TABELAS_ORCAMENTO.map((item) => <option key={item} value={item}>{item}</option>)}
                              </select>
                            </label>
                            <label className="full">
                              <span>Observações gerais</span>
                              <textarea rows={3} value={orcamentoDraft.observacoes} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, observacoes: e.target.value })} />
                            </label>
                            <label className="full">
                              <span>Nova observação ou alteração</span>
                              <textarea
                                rows={3}
                                value={novaObservacaoOrcamento}
                                onChange={(e) => setNovaObservacaoOrcamento(e.target.value)}
                                placeholder="Ex.: paciente pediu ajuste, alterei procedimento, aguardando retorno..."
                              />
                            </label>
                          </div>
                          <div className="budget-history-panel">
                            <div className="budget-history-header">
                              <strong>Histórico do orçamento</strong>
                              <span>{historicoOrcamento.length} registro(s)</span>
                            </div>
                            {historicoOrcamento.length ? (
                              <div className="budget-history-list">
                                {historicoOrcamento.map((item) => (
                                  <article key={item.id} className="budget-history-item">
                                    <div className="budget-history-item-top">
                                      <strong>{item.tipo === "ALTERACAO" ? "Alteração" : "Observação"}</strong>
                                      <span>{formatarDataHora(item.criadoEm)}</span>
                                    </div>
                                    <div className="budget-history-item-meta">
                                      {item.criadoPor ? `Por ${item.criadoPor}` : "Usuário não informado"}
                                    </div>
                                    <p>{item.observacao || "-"}</p>
                                  </article>
                                ))}
                              </div>
                            ) : (
                              <span className="empty-inline">Nenhuma observação salva neste orçamento.</span>
                            )}
                          </div>
                        </article>

                        <article className="panel commercial-contract-card">
                          <div className="commercial-contract-summary">
                            <div><span>Status</span><strong>{orcamentoStatusAtual === "APROVADO" ? "Aprovado" : "Em Aberto"}</strong></div>
                            <div><span>Forma de pagamento</span><strong>{resumoFormaPagamento(planoPagamento)}</strong></div>
                            <div><span>Total</span><strong>{contratoAtivoResumo?.valorTotal || formatarMoeda(totalOrcamentoFinal)}</strong></div>
                          </div>
                          <div className="budget-crm-shortcut">
                            <div className="budget-crm-shortcut-head">
                              <strong>CRM rápido</strong>
                              <span>Use quando o paciente não fechar na hora.</span>
                            </div>
                            <div className="form-grid two">
                              <label>
                                <span>Status CRM</span>
                                <select value={crmAtalhoStatus} onChange={(e) => setCrmAtalhoStatus(e.target.value)}>
                                  {STATUS_RESGATE_ORCAMENTO.map((status) => (
                                    <option key={status} value={status}>{status}</option>
                                  ))}
                                </select>
                              </label>
                              <label>
                                <span>Retorno CRM</span>
                                <input type="date" value={orcamentoDraft.dataRetornoCrm} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, dataRetornoCrm: e.target.value })} />
                              </label>
                              <label className="full">
                                <span>Nova observação do CRM</span>
                                <textarea
                                  rows={3}
                                  value={crmAtalhoObservacao}
                                  onChange={(e) => setCrmAtalhoObservacao(e.target.value)}
                                  placeholder="Ex.: paciente achou alto, pediu retorno na próxima semana..."
                                />
                              </label>
                            </div>
                            <div className="budget-crm-shortcut-actions">
                              <button type="button" className="primary-action" onClick={salvarAtalhoCrmOrcamento} disabled={salvandoCrmAtalho}>
                                {salvandoCrmAtalho ? "Salvando..." : "Salvar CRM"}
                              </button>
                            </div>
                            <div className="budget-crm-last-touch">
                              <strong>{crmUltimoContatoResumo.em || "Sem registro"}</strong>
                              <span>{crmUltimoContatoResumo.por || "-"}</span>
                              <span>{crmUltimoContatoResumo.observacao || ""}</span>
                            </div>
                            <div className="budget-crm-history-list">
                              {crmHistoricoOrcamento.length ? crmHistoricoOrcamento.map((item) => (
                                <article key={item.id} className="budget-crm-history-item">
                                  <div className="budget-crm-history-top">
                                    <strong>{item.criadoEm || "Sem data"}</strong>
                                    <span>{item.criadoPor || "-"}</span>
                                  </div>
                                  <span>{item.status || "-"}</span>
                                  <p>{item.observacao || "-"}</p>
                                </article>
                              )) : <span className="empty-inline">Sem histórico do CRM neste orçamento.</span>}
                            </div>
                          </div>
                          <div className="payment-table-shell">
                            <table className="payment-table">
                              <thead>
                                <tr>
                                  <th>Parcela</th>
                                  <th>Data</th>
                                  <th>Forma</th>
                                  <th>Valor</th>
                                </tr>
                              </thead>
                              <tbody>
                                {planoPagamento.linhas.map((linha, indice) => (
                                  <tr key={`${linha.descricao}-${indice}`}>
                                    <td>{linha.descricao}</td>
                                    <td>{formatarDataCurta(linha.data)}</td>
                                    <td>{linha.forma}</td>
                                    <td>{formatarMoeda(linha.valor)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </article>
                      </div>

                      <div className="budget-preview-body commercial-contract-procedures">
                        {procedimentosOrcamento.length ? procedimentosOrcamento.map((item) => (
                          <article key={item.id} className={`budget-preview-item${item.regioes.every((regiao) => !regiao.ativo) ? " ghost" : ""}`}>
                            <div className="budget-preview-item-row">
                              <div className="budget-preview-item-main budget-preview-item-main-rich">
                                <div className="budget-preview-item-top">
                                  <label className="budget-preview-check">
                                    <input
                                      type="checkbox"
                                      checked={item.regioes.length > 0 && item.regioes.every((regiao) => regiao.ativo)}
                                      onChange={() => alternarTodasRegioes(item.id)}
                                    />
                                  </label>
                                  <button type="button" className="budget-preview-expand" onClick={() => alternarProcedimentoExpandido(item.id)}>
                                    <ChevronDown size={16} className={item.expandido ? "expanded" : ""} />
                                    <div className="budget-preview-expand-copy">
                                      <strong>{`${item.nome}(x${item.regioes.length})`}</strong>
                                      <span className="budget-preview-inline-summary">
                                        {`Dentes/Regiões: ${item.regioes.map((regiao) => regiao.nome || "Não informada").join(", ")}`}
                                      </span>
                                    </div>
                                  </button>
                                </div>
                                <div className="budget-preview-meta">
                                  <span className="budget-preview-meta-line">{item.clinica}</span>
                                  <span className="budget-preview-meta-line">{item.profissional}</span>
                                </div>
                              </div>
                              <div className="budget-preview-value">
                                <strong>{formatarMoeda(subtotalProcedimento(item))}</strong>
                                <div className="budget-preview-value-actions">
                                  <button type="button" className="budget-preview-value-action" onClick={() => editarProcedimentoOrcamento(item.id)}>
                                    <Pencil size={16} />
                                    EDITAR
                                  </button>
                                  <button type="button" className="budget-preview-value-action budget-preview-value-action-danger" onClick={() => excluirProcedimentoOrcamento(item.id)}>
                                    {item.regioes.every((regiao) => !regiao.ativo) ? <Plus size={16} /> : <X size={16} />}
                                    {item.regioes.every((regiao) => !regiao.ativo) ? "RESTAURAR" : "RETIRAR"}
                                  </button>
                                </div>
                              </div>
                            </div>
                            {item.expandido ? (
                              <div className="budget-preview-detail-shell">
                                <div className="budget-preview-detail-list">
                                  {item.regioes.map((regiao) => (
                                    <div key={regiao.id} className={`budget-preview-detail-row${regiao.ativo ? "" : " muted"}`}>
                                      <label className="budget-preview-check">
                                        <input
                                          type="checkbox"
                                          checked={regiao.ativo}
                                          onChange={() => alternarRegiaoAtiva(item.id, regiao.id)}
                                        />
                                      </label>
                                      <div className="budget-preview-detail-body">
                                        <span className="budget-preview-region-name">{regiao.nome || "Região não informada"}</span>
                                        <span className="budget-preview-detail-copy">
                                          {regiao.faces.length ? `Faces: ${regiao.faces.join(", ")}` : "Sem faces selecionadas"}
                                        </span>
                                        <div className="budget-preview-faces">
                                          {FACES_PADRAO.map((face) => (
                                            <button
                                              key={face}
                                              type="button"
                                              className={`budget-face-chip${regiao.faces.includes(face) ? " active" : ""}`}
                                              onClick={() => atualizarFacesRegiao(item.id, regiao.id, face)}
                                            >
                                              {face}
                                            </button>
                                          ))}
                                        </div>
                                      </div>
                                      <input
                                        className="budget-preview-value-input"
                                        value={formatarMoeda(regiao.valor)}
                                        onChange={(e) => atualizarValorRegiao(item.id, regiao.id, e.target.value)}
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : null}
                          </article>
                        )) : (
                          <div className="budget-preview-empty">
                            <strong>Sem procedimentos carregados.</strong>
                            <span>Use o editor completo para adicionar novos procedimentos ao contrato.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="budget-list-shell">
                      {ficha?.contratos.length ? ficha.contratos.map((contrato) => (
                        <article key={contrato.id} className="budget-list-row">
                          <div className="budget-list-row-left">
                            <button
                              type="button"
                              className={`budget-status-badge ${contrato.status === "APROVADO" ? "approved" : contrato.status === "DISTRATADO" ? "distracted" : "open"}`}
                              disabled={alterandoStatusOrcamentoId === contrato.id || !usuarioPodeAprovarOrcamentoComPermissao || contrato.status === "DISTRATADO"}
                              onClick={() => {
                                if (contrato.status === "APROVADO") setConfirmarDesaprovarId(contrato.id);
                                else void aprovarOrcamento(contrato.id);
                              }}
                              title={usuarioPodeAprovarOrcamentoComPermissao ? undefined : "Aprovação e desaprovação exigem perfil Administrador com edição em Financeiro/Orçamentos"}
                            >
                              {alterandoStatusOrcamentoId === contrato.id
                                ? "Salvando..."
                                : contrato.status === "DISTRATADO"
                                  ? "Distratado"
                                : contrato.status === "APROVADO"
                                  ? "Aprovado"
                                  : "Em Aberto"}
                            </button>
                            <span>{contrato.dataCriacao || "Sem data"}</span>
                            {contrato.aprovadoPor ? <span>{`Aprovado por ${contrato.aprovadoPor}`}</span> : null}
                          </div>
                          <button
                            type="button"
                            className="budget-list-row-main"
                            onClick={() => void abrirContratoNaAba(contrato.id)}
                          >
                            <strong>{`Orçamento #${contrato.id}`}</strong>
                            <span>{contrato.procedimentos.join(", ") || "Sem procedimentos"}</span>
                          </button>
                          <div className="budget-list-row-actions">
                            <strong className="budget-list-row-value">{contrato.valorTotal}</strong>
                            {(contrato.status === "APROVADO" || contrato.status === "DISTRATADO") && usuarioPodeAprovarOrcamentoComPermissao ? (
                              <>
                                {contrato.status === "APROVADO" ? <button type="button" className="ghost-action compact" onClick={() => setConfirmarDesaprovarId(contrato.id)}>
                                  Desaprovar
                                </button> : null}
                                <button type="button" className="primary-action compact" onClick={() => void abrirDistrato(contrato.id)} disabled={carregandoDistrato}>
                                  {carregandoDistrato ? "Carregando..." : contrato.status === "DISTRATADO" ? "Editar distrato" : "Distrato"}
                                </button>
                              </>
                            ) : null}
                            <button
                              type="button"
                              className="ghost-action danger compact"
                              onClick={() => void excluirOrcamento(contrato.id, contrato.status || "")}
                              disabled={excluindoOrcamentoId === contrato.id || !usuarioPodeEditarOrcamento}
                            >
                              {excluindoOrcamentoId === contrato.id ? "Excluindo..." : "Excluir"}
                            </button>
                          </div>
                        </article>
                      )) : <span className="empty-inline">Sem contratos vinculados.</span>}
                    </div>
                  )}
                </div>
              ) : null}
            </article>
          )}
        </div>
      </article>
    </section>
  ) : null;

  function renderOdontogramaClinico() {
    return (
      <div className="clinical-odontograma-layout">
        <div className="clinical-odontograma-main">
          <div className="clinical-odontograma-toolbar">
            <label className="search-box clinical-odontograma-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Buscar dente, elemento ou procedimento..."
                value={buscaOdontogramaClinico}
                onChange={(e) => setBuscaOdontogramaClinico(e.target.value)}
              />
            </label>
            <label>
              <span>Dentição</span>
              <select value={denticaoClinica} onChange={(e) => {
                setDenticaoClinica(e.target.value as (typeof DENTICOES_CLINICAS)[number]);
                setElementoClinicoAtivo([]);
              }}>
                {DENTICOES_CLINICAS.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
            {elementoClinicoAtivo.length ? (
              <button type="button" className="ghost-action" onClick={() => setElementoClinicoAtivo([])}>
                Limpar seleção
              </button>
            ) : null}
          </div>

          {denticaoClinica === "Todas" ? (
            <div className="clinical-odontograma-stack">
              <Odontograma
                denticao="Permanente"
                dentesContratados={dentesContratados.filter((dente) => dente < 50)}
                dentesSelecionados={elementoClinicoAtivo.filter((dente) => dente < 50)}
                onSelectTooth={(toothId) => {
                  setElementoClinicoAtivo((atual) => atual.includes(toothId) ? atual.filter((item) => item !== toothId) : [toothId]);
                }}
              />
              <Odontograma
                denticao="Decidua"
                dentesContratados={dentesContratados.filter((dente) => dente >= 51 && dente <= 85)}
                dentesSelecionados={elementoClinicoAtivo.filter((dente) => dente >= 51 && dente <= 85)}
                onSelectTooth={(toothId) => {
                  setElementoClinicoAtivo((atual) => atual.includes(toothId) ? atual.filter((item) => item !== toothId) : [toothId]);
                }}
              />
            </div>
          ) : (
            <Odontograma
              denticao={denticaoClinica}
              dentesContratados={dentesContratadosClinicos}
              dentesSelecionados={elementoClinicoAtivo}
              onSelectTooth={(toothId) => {
                setElementoClinicoAtivo((atual) => atual.includes(toothId) ? atual.filter((item) => item !== toothId) : [toothId]);
              }}
            />
          )}
        </div>

        <aside className="clinical-element-list">
          <div className="clinical-element-list-header">
            <strong>Procedimentos por elemento</strong>
            <span>{elementosOdontogramaListados.length} item(ns)</span>
          </div>

          <div className="clinical-element-list-body">
            {elementosOdontogramaListados.length ? elementosOdontogramaListados.map((item) => (
              <article key={`${item.elemento}-${item.denticao || "geral"}`} className="clinical-element-card">
                <div className="clinical-element-card-top">
                  <strong>{item.dente != null ? `Elemento ${item.elemento}` : item.elemento}</strong>
                  {item.denticao ? <span>{item.denticao}</span> : null}
                </div>
                <div className="clinical-element-procedures">
                  {item.procedimentos.map((procedimento) => (
                    <span key={`${item.elemento}-${procedimento}`} className="clinical-element-procedure">{procedimento}</span>
                  ))}
                </div>
              </article>
            )) : <span className="empty-inline">Nenhum procedimento contratado nesta dentição.</span>}
          </div>
        </aside>
      </div>
    );
  }

  function renderOrdemServico() {
    const etapasPadrao = procedimentoOrdemServicoSelecionado?.etapasPadrao || [];
    const opcoesEtapa = [...etapasPadrao, "Outro"];
    const procedimentoManualPreenchido = ordemServicoForm.procedimentoNomeManual.trim().length > 0;
    return (
      <div className="clinical-panel">
        <div className="clinical-panel-header">
          <div>
            <strong>Ordem de serviço protético</strong>
            <span>Base vinculada ao arquivo ORDEM DE SERVIÇO PROTÉTICO e à tabela de procedimentos.</span>
          </div>
        </div>

        <div className="users-create-grid procedures-form-grid">
          <label className="procedures-form-wide">
            <span>Procedimento</span>
            <select
              value={ordemServicoForm.procedimentoId}
              onChange={(event) => redefinirOrdemServicoForm(event.target.value)}
            >
              <option value="">Informar procedimento não listado</option>
                {procedimentosContratadosPaciente.map((item) => (
                  <option key={item.value} value={item.value}>{item.nome}</option>
                ))}
              </select>
            </label>
          <label className="procedures-form-wide">
            <span>Procedimento não listado</span>
            <input
              value={ordemServicoForm.procedimentoNomeManual}
              onChange={(event) => setOrdemServicoForm((atual) => ({ ...atual, procedimentoNomeManual: event.target.value }))}
              placeholder="Digite aqui quando não estiver na lista"
            />
          </label>

          <label>
            <span>Elemento ou arcada</span>
            <input
              value={ordemServicoForm.elementoArcada}
              onChange={(event) => setOrdemServicoForm((atual) => ({ ...atual, elementoArcada: event.target.value }))}
              placeholder="Ex.: 11, 21 ou Arcada superior"
            />
          </label>

          <label>
            <span>Escala</span>
            <input
              value={ordemServicoForm.escala}
              onChange={(event) => setOrdemServicoForm((atual) => ({ ...atual, escala: event.target.value }))}
              placeholder="Informe a escala"
            />
          </label>

          <label>
            <span>Cor</span>
            <input
              value={ordemServicoForm.cor}
              onChange={(event) => setOrdemServicoForm((atual) => ({ ...atual, cor: event.target.value }))}
              placeholder="Informe a cor"
            />
          </label>

          <label>
            <span>Data de retorno solicitada</span>
            <input
              type="date"
              value={ordemServicoForm.retornoSolicitado}
              onChange={(event) => setOrdemServicoForm((atual) => ({ ...atual, retornoSolicitado: event.target.value }))}
            />
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={ordemServicoForm.cargaImediata}
              onChange={(event) => setOrdemServicoForm((atual) => ({ ...atual, cargaImediata: event.target.checked }))}
            />
            <span>Carga imediata</span>
          </label>

          {(procedimentoOrdemServicoSelecionado || !procedimentosContratadosPaciente.length || procedimentoManualPreenchido) ? (
            <div className="procedures-form-wide os-steps-box">
              <div className="clinical-panel-header compact">
                <div>
                  <strong>Etapas</strong>
                  <span>Selecione as etapas da planilha. Se usar Outro, a descrição é obrigatória.</span>
                </div>
                <button type="button" className="ghost-action" onClick={adicionarEtapaOrdemServico}>Adicionar etapa</button>
              </div>
              <div className="os-steps-list">
                {ordemServicoForm.etapas.map((item) => (
                  <div key={item.id} className="os-step-row">
                    <select value={item.etapa} onChange={(event) => atualizarEtapaOrdemServico(item.id, { etapa: event.target.value })}>
                      <option value="">Selecione a etapa</option>
                      {opcoesEtapa.map((opcao) => (
                        <option key={opcao} value={opcao}>{opcao}</option>
                      ))}
                    </select>
                    {item.etapa === "Outro" ? (
                      <input
                        value={item.descricaoOutro}
                        onChange={(event) => atualizarEtapaOrdemServico(item.id, { descricaoOutro: event.target.value })}
                        placeholder="Descreva a etapa"
                      />
                    ) : (
                      <input value={item.etapa} readOnly placeholder="Etapa selecionada" />
                    )}
                    <button type="button" className="ghost-action danger" onClick={() => removerEtapaOrdemServico(item.id)}>Remover</button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <label className="procedures-form-wide">
            <span>Observação</span>
            <textarea
              rows={4}
              value={ordemServicoForm.observacao}
              onChange={(event) => setOrdemServicoForm((atual) => ({ ...atual, observacao: event.target.value }))}
            />
          </label>
        </div>

        <div className="users-template-actions">
          <button type="button" className="primary-action" onClick={salvarOrdemServicoPaciente} disabled={salvandoOrdemServico}>
            Salvar ordem de serviço
          </button>
        </div>

        <div className="clinical-elements-panel">
          <div className="clinical-elements-header">
            <strong>Ordens salvas</strong>
            <span>{ordensServico.length} item(ns)</span>
          </div>
          {ordensServico.length ? ordensServico.map((item) => (
            <div key={item.id} className="clinical-element-card">
              <div className="clinical-element-row">
                <strong>{item.procedimentoNome}</strong>
                <span>{formatarDataHora(item.criadoEm)}</span>
              </div>
              <div className="clinical-element-row muted">
                <span>{item.criadoPor ? `Feito por ${item.criadoPor}` : "Autor não informado"}</span>
                <span>{item.elementoArcada || "Sem elemento informado"}</span>
              </div>
              <div className="clinical-element-row muted">
                <span>Escala: {item.escala || "-"}</span>
                <span>Cor: {item.cor || "-"}</span>
              </div>
              <div className="clinical-element-row muted">
                <span>{item.cargaImediata ? "Carga imediata" : "Sem carga imediata"}</span>
                <span>Retorno: {formatarDataCurta(item.retornoSolicitado) || "Não informado"}</span>
              </div>
              <div className="clinical-element-procedures">
                {item.etapas.map((etapa, indice) => (
                  <span key={`${item.id}-${indice}`} className="clinical-element-procedure">
                    {etapa.etapa === "Outro" ? `Outro: ${etapa.descricao_outro}` : etapa.etapa}
                  </span>
                ))}
              </div>
              {item.observacao ? <p className="clinical-element-note">{item.observacao}</p> : null}
              {item.documentoNome && pacienteAtivoId ? (
                <div className="users-template-actions">
                  <button type="button" className="ghost-action" onClick={() => abrirArquivo(urlDocumentoPaciente(pacienteAtivoId, item.documentoNome || "", true))}>
                    Baixar Word
                  </button>
                </div>
              ) : null}
            </div>
          )) : <span className="empty-inline">Nenhuma ordem de serviço salva para este paciente.</span>}
        </div>
      </div>
    );
  }

  const resumoDistrato = distratoDraft ? (() => {
    const executado = distratoDraft.itens.reduce((total, item) => {
      const percentual = item.situacao === "INTEGRAL" ? 100 : item.situacao === "PARCIAL" ? Number(item.percentual.replace(",", ".")) || 0 : 0;
      return total + item.valor * percentual / 100;
    }, 0);
    const naoExecutado = Math.max(0, distratoDraft.valorContrato - executado);
    const multa = distratoDraft.multaDispensada === "NAO" ? naoExecutado * 0.10 : 0;
    const resultadoCalculado = parseMoeda(distratoDraft.valorPago) - executado - multa;
    const totalParcelado = Math.max(1, Number(distratoDraft.quantidadeParcelas) || 1) * parseMoeda(distratoDraft.valorParcela);
    const resultado = distratoDraft.quitacaoSemSaldo ? 0 : totalParcelado > 0 ? (resultadoCalculado >= 0 ? totalParcelado : -totalParcelado) : resultadoCalculado;
    return { executado, naoExecutado, multa, resultado };
  })() : null;

  return (
    <section className="module-shell">
      <div ref={feedbackRef} />
      {feedback ? <article className="panel compact-panel">{feedback}</article> : null}
      {erro ? <article className="panel compact-panel">{erro}</article> : null}

      {renderListaPacientes}
      {pacienteAtivoId ? (
        carregandoFicha ? <article className="panel compact-panel">Carregando ficha do paciente...</article> : renderFichaPacienteNova
      ) : null}

      {modalRecebivelAberto && recebivelForm ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell modal-shell-finance">
            <header className="modal-header">
              <div>
                <span className="panel-kicker">Financeiro</span>
                <h2>{recebivelModalModo === "baixa" ? "Baixar parcela" : "Editar parcela"}</h2>
                <span className="finance-modal-subtitle">
                  {recebivelSelecionadoDetalhe?.parcela ? `Parcela ${recebivelSelecionadoDetalhe.parcela}` : "Recebível avulso"}
                  {recebivelSelecionadoDetalhe?.vencimento ? ` · vence em ${recebivelSelecionadoDetalhe.vencimento}` : ""}
                </span>
              </div>
              <button type="button" className="icon-only" onClick={fecharRecebivel}>×</button>
            </header>

            <div className="modal-body">
              <div className="finance-modal-summary">
                <div>
                  <span>Valor atual</span>
                  <strong>{recebivelSelecionadoDetalhe?.valor || recebivelForm.valor || "-"}</strong>
                </div>
                <div>
                  <span>Status atual</span>
                  <strong>{recebivelSelecionadoDetalhe?.status || recebivelForm.status || "-"}</strong>
                </div>
                <div>
                  <span>Forma</span>
                  <strong>{recebivelSelecionadoDetalhe?.formaPagamento || recebivelForm.formaPagamento || "-"}</strong>
                </div>
                <div>
                  <span>Pagamento</span>
                  <strong>{recebivelSelecionadoDetalhe?.dataPagamento || recebivelForm.dataPagamento || "Não baixado"}</strong>
                </div>
              </div>

              {recebivelModalModo === "edicao" ? (
                <div className="finance-modal-quick-actions">
                  <button type="button" className="ghost-action compact" onClick={() => aplicarStatusRecebivel("Aberto")}>Reabrir</button>
                  <button type="button" className="ghost-action compact" onClick={() => aplicarStatusRecebivel("Atrasado")}>Marcar atrasado</button>
                  <button type="button" className="ghost-action compact" onClick={() => aplicarStatusRecebivel("Suspenso")}>Suspender</button>
                  <button type="button" className="ghost-action compact" onClick={() => aplicarStatusRecebivel("Cancelado")}>Cancelar</button>
                  <button type="button" className="primary-action compact" onClick={marcarRecebivelPagoHoje}>Marcar pago hoje</button>
                </div>
              ) : null}

              <div className="finance-modal-grid">
                <label>
                  <span>Vencimento</span>
                  <input
                    type="date"
                    value={recebivelForm.vencimento}
                    onChange={(e) => setRecebivelForm({ ...recebivelForm, vencimento: e.target.value })}
                  />
                </label>
                <label>
                  <span>Forma de pagamento</span>
                  <select
                    value={recebivelForm.formaPagamento}
                    onChange={(e) => setRecebivelForm({ ...recebivelForm, formaPagamento: e.target.value })}
                  >
                    {FORMAS_PAGAMENTO.map((forma) => (
                      <option key={forma.value} value={forma.label.toUpperCase()}>{forma.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Status</span>
                  <select
                    value={recebivelForm.status}
                    onChange={(e) => setRecebivelForm({
                      ...recebivelForm,
                      status: e.target.value,
                      dataPagamento: e.target.value === "Pago" ? (recebivelForm.dataPagamento || dataHojeIso()) : ""
                    })}
                    disabled={recebivelModalModo === "baixa"}
                  >
                    {STATUS_RECEBIVEIS_MODAL.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Data do pagamento</span>
                  <input
                    type="date"
                    value={recebivelForm.dataPagamento}
                    onChange={(e) => setRecebivelForm({ ...recebivelForm, dataPagamento: e.target.value })}
                    disabled={recebivelForm.status !== "Pago"}
                  />
                </label>
                <label className="full">
                  <span>Valor</span>
                  <input
                    value={recebivelForm.valor}
                    onFocus={(e) => e.currentTarget.select()}
                    onChange={(e) => setRecebivelForm({ ...recebivelForm, valor: e.target.value })}
                  />
                </label>
                <label className="full">
                  <span>Observação</span>
                  <textarea
                    rows={4}
                    value={recebivelForm.observacao}
                    onChange={(e) => setRecebivelForm({ ...recebivelForm, observacao: e.target.value })}
                  />
                </label>
              </div>

              {recebivelSelecionadoDetalhe?.historicoCobranca?.length ? (
                <div className="finance-modal-history">
                  <div className="finance-modal-history-header">
                    <strong>Histórico</strong>
                    <span>{recebivelSelecionadoDetalhe.historicoCobranca.length} registro(s)</span>
                  </div>
                  <div className="finance-modal-history-list">
                    {recebivelSelecionadoDetalhe.historicoCobranca.map((item) => (
                      <article key={item.id} className="finance-modal-history-item">
                        <div>
                          <strong>{item.status || "Registro"}</strong>
                          <span>{item.criadoEm || "Data não informada"}{item.criadoPor ? ` · ${item.criadoPor}` : ""}</span>
                        </div>
                        <p>{item.observacao || "Sem observação."}</p>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <footer className="modal-footer">
              <button type="button" className="ghost-action" onClick={fecharRecebivel}>Fechar</button>
              <button type="button" className="primary-action" onClick={() => salvarRecebivel()} disabled={salvandoRecebivel}>
                {salvandoRecebivel ? "Salvando..." : (recebivelModalModo === "baixa" ? "Confirmar baixa" : "Salvar parcela")}
              </button>
            </footer>
          </article>
        </div>
      ) : null}

      {modalNovoAberto ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell">
            <header className="modal-header">
              <div>
                <span className="panel-kicker">Cadastro</span>
                <h2>Novo paciente</h2>
              </div>
              <button type="button" className="icon-only" onClick={() => setModalNovoAberto(false)}>×</button>
            </header>

            <div className="modal-body">
              <div className="form-section-grid">
                <div className="form-block">
                  <h3>Dados principais</h3>
                  <div className="form-grid two">
                    <label><span>Nome *</span><input value={novoForm.nome} onChange={(e) => setNovoForm({ ...novoForm, nome: e.target.value })} /></label>
                    <label><span>Apelido</span><input value={novoForm.apelido} onChange={(e) => setNovoForm({ ...novoForm, apelido: e.target.value })} /></label>
                    <label>
                      <span>Sexo</span>
                      <select value={novoForm.sexo} onChange={(e) => setNovoForm({ ...novoForm, sexo: e.target.value })}>
                        <option value="">Selecionar</option>
                        {OPCOES_SEXO.map((opcao) => (
                          <option key={opcao} value={opcao}>
                            {opcao}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label><span>Nascimento</span><input value={novoForm.dataNascimento} onChange={(e) => setNovoForm(atualizarNascimentoPaciente(novoForm, e.target.value))} /></label>
                    <label><span>Menor de idade</span><input type="checkbox" checked={novoForm.menorIdade} onChange={(e) => setNovoForm(e.target.checked ? { ...novoForm, menorIdade: true } : limparCamposResponsavel({ ...novoForm, menorIdade: false }))} /></label>
                  </div>
                </div>

                <div className="form-block">
                  <h3>Contato</h3>
                  <div className="form-grid two">
                    <label className="highlight-field"><span>Telefone *</span><input value={novoForm.telefone} onChange={(e) => setNovoForm({ ...novoForm, telefone: e.target.value })} /></label>
                    <label><span>E-mail</span><input value={novoForm.email} onChange={(e) => setNovoForm({ ...novoForm, email: e.target.value })} /></label>
                    <label><span>CEP</span><input value={novoForm.cep} onChange={(e) => setNovoForm({ ...novoForm, cep: e.target.value })} onBlur={() => aplicarCep(novoForm, setNovoForm)} /></label>
                    <label><span>Endereço</span><input value={novoForm.endereco} onChange={(e) => setNovoForm({ ...novoForm, endereco: e.target.value })} /></label>
                    <label><span>Número</span><input value={novoForm.numero} onChange={(e) => setNovoForm({ ...novoForm, numero: e.target.value })} /></label>
                    <label><span>Bairro</span><input value={novoForm.bairro} onChange={(e) => setNovoForm({ ...novoForm, bairro: e.target.value })} /></label>
                    <label><span>Cidade</span><input value={novoForm.cidade} onChange={(e) => setNovoForm({ ...novoForm, cidade: e.target.value })} /></label>
                    <label><span>Estado</span><input value={novoForm.estado} onChange={(e) => setNovoForm({ ...novoForm, estado: e.target.value })} /></label>
                  </div>
                </div>

                <div className="form-block">
                  <h3>Documentos</h3>
                  <div className="form-grid two">
                    <label><span>Prontuário</span><input value={novoForm.prontuario} readOnly placeholder="Gerado automaticamente" /></label>
                    <label><span>CPF</span><input value={novoForm.cpf} onChange={(e) => setNovoForm({ ...novoForm, cpf: formatarCpfInput(e.target.value) })} /></label>
                    <label><span>RG</span><input value={novoForm.rg} onChange={(e) => setNovoForm({ ...novoForm, rg: formatarRgInput(e.target.value) })} /></label>
                  </div>
                </div>

                <div className="form-block">
                  <h3>Complementar</h3>
                  <div className="form-grid two">
                    <label><span>Estado civil</span><input value={novoForm.estadoCivil} onChange={(e) => setNovoForm({ ...novoForm, estadoCivil: e.target.value })} /></label>
                    <label><span>Responsável</span><input value={novoForm.responsavel} onChange={(e) => setNovoForm({ ...novoForm, responsavel: e.target.value })} /></label>
                    <label><span>CPF do responsável</span><input value={novoForm.cpfResponsavel} onChange={(e) => setNovoForm({ ...novoForm, cpfResponsavel: formatarCpfInput(e.target.value) })} /></label>
                    <label className="full"><span>Observações</span><textarea rows={5} value={novoForm.observacoes} onChange={(e) => setNovoForm({ ...novoForm, observacoes: e.target.value })} /></label>
                  </div>
                </div>

                <div className="form-block">
                  <h3>Agendar avaliação no CRM</h3>
                  <div className="form-grid two">
                    <label><span>Data da avaliação</span><input type="date" value={agendamentoAvaliacaoNovo.data} onChange={(e) => setAgendamentoAvaliacaoNovo((atual) => ({ ...atual, data: e.target.value }))} /></label>
                    <label><span>Hora da avaliação</span><input type="time" value={agendamentoAvaliacaoNovo.hora} onChange={(e) => setAgendamentoAvaliacaoNovo((atual) => ({ ...atual, hora: e.target.value }))} /></label>
                  </div>
                  <p className="patient-crm-quick-copy">Ao salvar e agendar, o paciente entra na Agenda no profissional "Avaliação" e vai para a etapa "Agendou avaliação" no CRM.</p>
                </div>
              </div>
            </div>

            <footer className="modal-footer">
              <div className="sticky-actions">
                <button type="button" className="ghost-action" onClick={() => setModalNovoAberto(false)}>Cancelar</button>
                <button type="button" className="ghost-action" onClick={() => void salvarNovoPaciente(true)} disabled={salvandoNovo || agendandoAvaliacao}>
                  {salvandoNovo && agendandoAvaliacao ? "Agendando..." : "Salvar e agendar avaliação"}
                </button>
                <button type="button" className="primary-action" onClick={() => void salvarNovoPaciente()} disabled={salvandoNovo}>
                  {salvandoNovo ? "Salvando..." : "Salvar paciente"}
                </button>
              </div>
            </footer>
          </article>
        </div>
      ) : null}

      {modalDescontoAberto ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell modal-shell-discount">
            <header className="modal-header">
              <div>
                <h2>Valor e desconto</h2>
              </div>
              <button type="button" className="icon-only" onClick={() => setModalDescontoAberto(false)}>×</button>
            </header>
            <div className="modal-body">
              <div className="discount-modal-grid">
                <label>
                  <span>Valor dos procedimentos</span>
                  <input value={formatarMoeda(totalOrcamento)} disabled />
                </label>
                <label>
                  <span>Desconto %</span>
                  <input
                    value={descontoEditor.percentual}
                    onChange={(e) => setDescontoEditor({ ...descontoEditor, percentual: e.target.value, contratado: "" })}
                    placeholder="0,00"
                  />
                </label>
                <label>
                  <span>Valor do desconto</span>
                  <input
                    value={descontoEditor.valor}
                    onChange={(e) => setDescontoEditor({ ...descontoEditor, valor: formatarMoedaInput(e.target.value), contratado: "" })}
                    placeholder="R$ 0,00"
                  />
                </label>
                <label>
                  <span>Valor contratado</span>
                  <input
                    value={descontoEditor.contratado}
                    onChange={(e) => setDescontoEditor({ ...descontoEditor, contratado: formatarMoedaInput(e.target.value), percentual: "", valor: "" })}
                    placeholder="R$ 0,00"
                  />
                </label>
                <label>
                  <span>Validade do orçamento</span>
                  <input
                    type="date"
                    value={descontoEditor.validade}
                    onChange={(e) => setDescontoEditor({ ...descontoEditor, validade: e.target.value })}
                  />
                </label>
                <label className="full">
                  <span>Valor final</span>
                  <input
                    value={formatarMoeda(clamp(parseMoeda(descontoEditor.contratado), 0, totalOrcamento) || Math.max(0, totalOrcamento - Math.min(totalOrcamento, ((totalOrcamento * clamp(parseMoeda(descontoEditor.percentual), 0, 100)) / 100) + clamp(parseMoeda(descontoEditor.valor), 0, totalOrcamento))))}
                    disabled
                  />
                </label>
              </div>
            </div>
            <footer className="modal-footer">
              <button type="button" className="ghost-action" onClick={() => setModalDescontoAberto(false)}>Cancelar</button>
              <button type="button" className="primary-action" onClick={confirmarDesconto}>Confirmar</button>
            </footer>
          </article>
        </div>
      ) : null}

      {modalOrcamentoAberto ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell modal-shell-budget">
            <header className="modal-header">
              <div>
                <span className="panel-kicker">Comercial</span>
                <h2>{orcamentoEditandoId ? `Orçamento #${orcamentoEditandoId}` : "Novo orçamento"}</h2>
              </div>
              <button type="button" className="icon-only" onClick={() => setModalOrcamentoAberto(false)}>
                <X size={20} />
              </button>
            </header>

            <div className="modal-body budget-modal-body">
              {erro ? <div className="budget-save-error" role="alert">{erro}</div> : null}
              <div className="budget-builder-grid">
                <section className="budget-builder-form">
                  {renderCalculadoraFinanceiraOrcamento(totalOrcamentoFinal)}
                  <div className="form-section-grid">
                    <div className="form-block">
                      <h3>Identificação</h3>
                      <div className="form-grid three">
                        <label>
                          <span>Clínica</span>
                          <select value={orcamentoDraft.clinica} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, clinica: e.target.value })} disabled={orcamentoBloqueado}>
                            {CLINICAS_ORCAMENTO.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span>Orçamento criado por</span>
                          <select value={orcamentoDraft.criadoPor} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, criadoPor: e.target.value })} disabled={orcamentoBloqueado}>
                            {CRIADORES_ORCAMENTO.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          <span>Data</span>
                          <input type="date" value={orcamentoDraft.data} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, data: e.target.value })} disabled={orcamentoBloqueado} />
                        </label>
                        <label>
                          <span>Data de retorno CRM</span>
                          <input type="date" value={orcamentoDraft.dataRetornoCrm} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, dataRetornoCrm: e.target.value })} disabled={orcamentoBloqueado} />
                        </label>
                        <label>
                          <span>NF (opcional até a aprovação)</span>
                          <select value={orcamentoDraft.nfSolicitada} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, nfSolicitada: e.target.value as "" | "SIM" | "NAO" })} disabled={orcamentoBloqueado}>
                            <option value="">Selecione</option>
                            <option value="SIM">Sim</option>
                            <option value="NAO">Não</option>
                          </select>
                        </label>
                        <label className="full">
                          <span>Observações gerais</span>
                          <textarea rows={3} value={orcamentoDraft.observacoes} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, observacoes: e.target.value })} disabled={orcamentoBloqueado} />
                        </label>
                        <label className="full">
                          <span>Nova observação ou alteração</span>
                          <textarea
                            rows={3}
                            value={novaObservacaoOrcamento}
                            onChange={(e) => setNovaObservacaoOrcamento(e.target.value)}
                            placeholder="Ex.: paciente pediu ajuste, alterei procedimento, aguardando retorno..."
                            disabled={orcamentoBloqueado}
                          />
                        </label>
                        <label className="budget-table-field">
                          <span>Tabela</span>
                          <select value={orcamentoDraft.tabela} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, tabela: e.target.value })} disabled={orcamentoBloqueado}>
                            {TABELAS_ORCAMENTO.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <div className="budget-history-panel">
                        <div className="budget-history-header">
                          <strong>Histórico do orçamento</strong>
                          <span>{historicoOrcamento.length} registro(s)</span>
                        </div>
                        {historicoOrcamento.length ? (
                          <div className="budget-history-list">
                            {historicoOrcamento.map((item) => (
                              <article key={item.id} className="budget-history-item">
                                <div className="budget-history-item-top">
                                  <strong>{item.tipo === "ALTERACAO" ? "Alteração" : "Observação"}</strong>
                                  <span>{formatarDataHora(item.criadoEm)}</span>
                                </div>
                                <div className="budget-history-item-meta">
                                  {item.criadoPor ? `Por ${item.criadoPor}` : "Usuário não informado"}
                                </div>
                                <p>{item.observacao || "-"}</p>
                              </article>
                            ))}
                          </div>
                        ) : (
                          <span className="empty-inline">Nenhuma observação salva neste orçamento.</span>
                        )}
                      </div>
                    </div>

                    <div className="form-block">
                      <div className="budget-procedure-header">
                        <h3>Adicionar procedimento</h3>
                        <button type="button" className="primary-action" onClick={adicionarProcedimentoAoOrcamento} disabled={!procedimentoSelecionado || orcamentoBloqueado}>
                          <Plus size={18} />
                          Adicionar
                        </button>
                      </div>

                      <div className="budget-search-field">
                        <Search size={18} />
                        <input
                          type="text"
                          placeholder="Buscar procedimento existente"
                          value={orcamentoDraft.termoProcedimento}
                          onChange={(e) => {
                            setProcedimentoSelecionado(null);
                            setOrcamentoDraft({ ...orcamentoDraft, termoProcedimento: e.target.value });
                          }}
                          disabled={orcamentoBloqueado}
                        />
                      </div>

                      {orcamentoDraft.termoProcedimento.trim() ? (
                        <div className="procedure-catalog-list procedure-catalog-dropdown">
                          {procedimentosFiltrados.length ? procedimentosFiltrados.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              className={`procedure-catalog-item${procedimentoSelecionado?.id === item.id ? " active" : ""}`}
                              onClick={() => selecionarProcedimento(item)}
                              disabled={orcamentoBloqueado}
                            >
                              <div>
                                <strong>{item.nome}</strong>
                                <span>{item.categoria}</span>
                              </div>
                              <strong>{formatarMoeda(item.valor)}</strong>
                            </button>
                          )) : (
                            <div className="procedure-catalog-empty">Nenhum procedimento encontrado.</div>
                          )}
                        </div>
                      ) : null}

                      {procedimentoSelecionado ? (
                        <div className="budget-procedure-editor">
                          <div className="budget-procedure-editor-head">
                            <strong>{procedimentoSelecionado.nome}</strong>
                            <button type="button" className="icon-only" onClick={() => setProcedimentoSelecionado(null)}>
                              <X size={18} />
                            </button>
                          </div>

                          <div className="form-grid three">
                            <label>
                              <span>Elemento</span>
                              <input
                                value={orcamentoDraft.regiaoInput}
                                onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, regiaoInput: e.target.value })}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    adicionarRegiaoSelecionada(orcamentoDraft.regiaoInput);
                                  }
                                }}
                                placeholder="Elemento"
                                disabled={orcamentoBloqueado}
                              />
                            </label>
                            <label>
                              <span>Dentista</span>
                              <select value={orcamentoDraft.profissional} onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, profissional: e.target.value })} disabled={orcamentoBloqueado}>
                                {PROFISSIONAIS_ORCAMENTO.map((item) => (
                                  <option key={item} value={item}>{item}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              <span>Valor unitário</span>
                              <input
                                value={orcamentoDraft.valorUnitario}
                                onChange={(e) => setOrcamentoDraft({ ...orcamentoDraft, valorUnitario: formatarMoedaInput(e.target.value) })}
                                placeholder="R$ 0,00"
                                disabled={orcamentoBloqueado}
                              />
                            </label>
                            <label>
                              <span>Dentição</span>
                              <select
                                value={orcamentoDraft.denticao}
                                onChange={(e) =>
                                  setOrcamentoDraft({
                                    ...orcamentoDraft,
                                    denticao: e.target.value,
                                    regiaoInput: "",
                                    regioesSelecionadas: []
                                  })}
                                disabled={orcamentoBloqueado}
                              >
                                {DENTICOES.map((item) => (
                                  <option key={item} value={item}>{item}</option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <div className="budget-region-shortcuts">
                            {OPCOES_ARCADA.map((item) => (
                              <button key={item} type="button" className="ghost-action" onClick={() => adicionarRegiaoSelecionada(item)} disabled={orcamentoBloqueado}>
                                {item}
                              </button>
                            ))}
                          </div>

                          <div className="budget-selected-regions">
                            {orcamentoDraft.regioesSelecionadas.length ? orcamentoDraft.regioesSelecionadas.map((regiao) => (
                              <button key={regiao} type="button" className="budget-region-chip active" onClick={() => removerRegiaoSelecionada(regiao)} disabled={orcamentoBloqueado}>
                                <span>{regiao}</span>
                                <X size={14} />
                              </button>
                            )) : (
                              <span className="empty-inline">Nenhum dente/região selecionado.</span>
                            )}
                          </div>

                          <Odontograma
                            denticao={orcamentoDraft.denticao as "Permanente" | "Decidua"}
                            dentesContratados={dentesContratados}
                            dentesSelecionados={dentesSelecionadosOdontograma}
                            onSelectTooth={(toothId) => {
                              if (!orcamentoBloqueado) alternarRegiaoSelecionada(String(toothId));
                            }}
                          />
                        </div>
                      ) : null}
                    </div>
                  </div>
                </section>

                <aside className="budget-preview-panel">
                  <header className="budget-preview-header">
                    <strong>Orçamento</strong>
                    <div className="budget-preview-actions">
                      <button
                        type="button"
                        className={`icon-only${modoReordenarOrcamento ? " active" : ""}`}
                        onClick={() => setModoReordenarOrcamento((atual) => !atual)}
                      >
                        <ArrowUpDown size={18} />
                      </button>
                      <button type="button" className="icon-only" onClick={imprimirOrcamentoAtual}><Printer size={18} /></button>
                      <button type="button" className="icon-only"><Mail size={18} /></button>
                      <div className="budget-menu-shell">
                        <button type="button" className={`icon-only${menuOrcamentoAberto ? " active" : ""}`} onClick={() => setMenuOrcamentoAberto((atual) => !atual)}>
                          <MoreVertical size={18} />
                        </button>
                        {menuOrcamentoAberto ? (
                          <div className="budget-menu-dropdown">
                            <button type="button" className="budget-menu-item" onClick={abrirModalDesconto}>DESCONTO</button>
                            {usuarioPodeAprovarOrcamentoComPermissao ? (
                              <button
                                type="button"
                                className="budget-menu-item"
                                onClick={() => {
                                  setMenuOrcamentoAberto(false);
                                  if (orcamentoEditandoId) setConfirmarDesaprovarId(orcamentoEditandoId);
                                }}
                              >
                                REPROVAR
                              </button>
                            ) : null}
                            <button type="button" className="budget-menu-item" onClick={() => setMenuOrcamentoAberto(false)}>REUTILIZAR ORÇAMENTO</button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </header>

                  <div className="budget-preview-body">
                    {dentesContratoOrcamentoPermanente.length || dentesContratoOrcamentoDecidua.length ? (
                      <section className="budget-preview-odontograma-shell">
                        <header className="budget-preview-odontograma-header">
                          <strong>Odontograma do contrato</strong>
                          <span>Quadrados preenchidos indicam os elementos contratados.</span>
                        </header>
                        {dentesContratoOrcamentoPermanente.length ? (
                          <Odontograma
                            denticao="Permanente"
                            dentesContratados={dentesContratoOrcamentoPermanente}
                            dentesSelecionados={[]}
                            onSelectTooth={() => {}}
                            interativo={false}
                            mostrarLegenda={false}
                          />
                        ) : null}
                        {dentesContratoOrcamentoDecidua.length ? (
                          <Odontograma
                            denticao="Decidua"
                            dentesContratados={dentesContratoOrcamentoDecidua}
                            dentesSelecionados={[]}
                            onSelectTooth={() => {}}
                            interativo={false}
                            mostrarLegenda={false}
                          />
                        ) : null}
                      </section>
                    ) : null}
                    {procedimentosOrcamento.length ? procedimentosOrcamento.map((item) => (
                      <article key={item.id} className={`budget-preview-item${item.regioes.every((regiao) => !regiao.ativo) ? " ghost" : ""}`}>
                        <div className="budget-preview-item-row">
                          <div className="budget-preview-item-main budget-preview-item-main-rich">
                            <div className="budget-preview-item-top">
                              <label className="budget-preview-check">
                                <input
                                  type="checkbox"
                                  checked={item.regioes.length > 0 && item.regioes.every((regiao) => regiao.ativo)}
                                  onChange={() => alternarTodasRegioes(item.id)}
                                />
                              </label>
                              <button type="button" className="budget-preview-expand" onClick={() => alternarProcedimentoExpandido(item.id)}>
                                <ChevronDown size={16} className={item.expandido ? "expanded" : ""} />
                                <div className="budget-preview-expand-copy">
                                  <strong>{`${item.nome}(x${item.regioes.length})`}</strong>
                                  <span className="budget-preview-inline-summary">
                                    {`Dentes/Regiões: ${item.regioes.map((regiao) => regiao.nome || "Não informada").join(", ")}`}
                                  </span>
                                </div>
                              </button>
                              {modoReordenarOrcamento ? (
                                <div className="budget-preview-order-actions">
                                  <button type="button" className="icon-only" onClick={() => moverProcedimentoOrcamento(item.id, "up")}>
                                    <ArrowUp size={15} />
                                  </button>
                                  <button type="button" className="icon-only" onClick={() => moverProcedimentoOrcamento(item.id, "down")}>
                                    <ArrowDown size={15} />
                                  </button>
                                </div>
                              ) : null}
                            </div>

                            <div className="budget-preview-meta">
                              <span className="budget-preview-meta-line">{item.clinica}</span>
                              <span className="budget-preview-meta-line">{item.profissional}</span>
                            </div>
                          </div>
                          <div className="budget-preview-value">
                            <strong>{formatarMoeda(subtotalProcedimento(item))}</strong>
                            <div className="budget-preview-value-actions">
                              <button
                                type="button"
                                className="budget-preview-value-action"
                                onClick={() => editarProcedimentoOrcamento(item.id)}
                                disabled={orcamentoBloqueado}
                              >
                                <Pencil size={16} />
                                EDITAR
                              </button>
                              <button
                                type="button"
                                className="budget-preview-value-action budget-preview-value-action-danger"
                                onClick={() => excluirProcedimentoOrcamento(item.id)}
                                disabled={orcamentoBloqueado}
                              >
                                {item.regioes.every((regiao) => !regiao.ativo) ? <Plus size={16} /> : <X size={16} />}
                                {item.regioes.every((regiao) => !regiao.ativo) ? "RESTAURAR" : "RETIRAR"}
                              </button>
                            </div>
                          </div>
                        </div>
                        {item.expandido ? (
                          <div className="budget-preview-detail-shell">
                            <div className="budget-preview-detail-list">
                              {item.regioes.map((regiao) => (
                                <div key={regiao.id} className={`budget-preview-detail-row${regiao.ativo ? "" : " muted"}`}>
                                  <label className="budget-preview-check">
                                    <input
                                      type="checkbox"
                                      checked={regiao.ativo}
                                      onChange={() => alternarRegiaoAtiva(item.id, regiao.id)}
                                      disabled={orcamentoBloqueado}
                                    />
                                  </label>
                                  <div className="budget-preview-detail-body">
                                    <span className="budget-preview-region-name">{regiao.nome || "Região não informada"}</span>
                                    <span className="budget-preview-detail-copy">
                                      {regiao.faces.length ? `Faces: ${regiao.faces.join(", ")}` : "Sem faces selecionadas"}
                                    </span>
                                    <div className="budget-preview-faces">
                                      {FACES_PADRAO.map((face) => (
                                        <button
                                          key={face}
                                          type="button"
                                          className={`budget-face-chip${regiao.faces.includes(face) ? " active" : ""}`}
                                          onClick={() => atualizarFacesRegiao(item.id, regiao.id, face)}
                                          disabled={orcamentoBloqueado}
                                        >
                                          {face}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                  <input
                                    className="budget-preview-value-input"
                                    value={formatarMoeda(regiao.valor)}
                                    onChange={(e) => atualizarValorRegiao(item.id, regiao.id, e.target.value)}
                                    disabled={orcamentoBloqueado}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </article>
                    )) : (
                      <div className="budget-preview-empty">
                        <strong>Seu orçamento aparece aqui.</strong>
                        <span>Selecione um procedimento da lista e clique em adicionar.</span>
                      </div>
                    )}
                  </div>

                  <footer className="budget-preview-footer">
                    <div className="budget-preview-total">
                      <span>Total Particular</span>
                      <div className="budget-preview-total-values">
                        {totalDesconto > 0 ? <em>{`(${resumoDescontoTexto()} desconto)`}</em> : null}
                        <strong>{formatarMoeda(totalOrcamentoFinal)}</strong>
                      </div>
                    </div>
                    <div className="budget-preview-footer-actions">
                      <button type="button" className="ghost-action budget-payment-action" onClick={abrirModalPagamento}>
                        {`Forma: ${resumoFormaPagamento(planoPagamento)}`}
                      </button>
                      <button type="button" className="primary-action" onClick={salvarOrcamentoPaciente} disabled={salvandoOrcamento || orcamentoBloqueado}>
                        {salvandoOrcamento ? "Salvando..." : "Salvar orçamento"}
                      </button>
                    </div>
                  </footer>
                </aside>
              </div>
            </div>
          </article>
        </div>
      ) : null}

      {modalPagamentoAberto ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell modal-shell-payment">
            <header className="modal-header">
              <div>
                <h2>Forma de Pagamento</h2>
              </div>
              <button type="button" className="icon-only" onClick={fecharModalPagamento}>
                <X size={20} />
              </button>
            </header>
            <div className="modal-body payment-modal-body">
              <div className="payment-modal-top">
                <label className="payment-check">
                  <input
                    type="checkbox"
                    checked={planoPagamentoEditor.entrada}
                    onChange={(e) => atualizarPlanoPagamentoBase("entrada", e.target.checked)}
                    disabled={orcamentoBloqueado}
                  />
                  Entrada
                </label>
                <label className="form-field">
                  <span>Parcelas</span>
                  <input
                    inputMode="numeric"
                    value={parcelasPagamentoTexto}
                    onChange={(e) => aplicarQuantidadeParcelas(e.target.value)}
                    onBlur={concluirQuantidadeParcelas}
                    placeholder="Ex.: 30"
                    disabled={orcamentoBloqueado}
                  />
                </label>
              </div>

              <div className="payment-table-shell">
                <table className="payment-table">
                  <thead>
                    <tr>
                      <th>Parcela</th>
                      <th>Data</th>
                      <th>Forma</th>
                      <th>Detalhe</th>
                      <th>Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {planoPagamentoEditor.linhas.map((linha, indice) => (
                      <tr key={`${linha.descricao}-${indice}`}>
                        <td>{linha.descricao}</td>
                        <td>
                          <input
                            type="date"
                            value={linha.data}
                            onChange={(e) => atualizarDataParcela(indice, e.target.value)}
                            disabled={orcamentoBloqueado}
                          />
                        </td>
                        <td>
                          <select value={linha.forma} onChange={(e) => atualizarFormaParcela(indice, e.target.value as FormaPagamentoOpcao)} disabled={orcamentoBloqueado}>
                            {FORMAS_PAGAMENTO.map((forma) => (
                              <option key={forma.value} value={forma.value}>{forma.label}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          {linha.forma === "CARTAO_CREDITO" ? (
                            <div className="payment-card-detail">
                              <span>Parcelas no cartao</span>
                              <select value={linha.parcelasCartao} onChange={(e) => atualizarParcelasCartao(indice, Number(e.target.value) || 1)} disabled={orcamentoBloqueado}>
                                {Array.from({ length: MAX_PARCELAS_CARTAO_CREDITO }, (_, itemIndice) => itemIndice + 1).map((opcao) => (
                                  <option key={opcao} value={opcao}>{`${opcao}x`}</option>
                                ))}
                              </select>
                            </div>
                          ) : FORMAS_A_VISTA.has(linha.forma) ? (
                            <span className="payment-inline-note">A vista</span>
                          ) : (
                            <span className="payment-inline-note">Mensal</span>
                          )}
                        </td>
                        <td>
                          <input
                            className="payment-value-input"
                            value={valoresParcelasEditando[indice] ?? formatarMoeda(linha.valor)}
                            onFocus={(e) => {
                              iniciarEdicaoValorParcela(indice, linha.valor);
                              window.setTimeout(() => e.target.select(), 0);
                            }}
                            onChange={(e) => alterarTextoValorParcela(indice, e.target.value)}
                            onBlur={() => concluirEdicaoValorParcela(indice)}
                            disabled={orcamentoBloqueado}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {planoPagamentoEditor.linhas.some((linha) => linha.forma === "PERMUTA") ? (
                <div className="payment-inline-note">O valor continuará no contrato, mas não será contabilizado como venda. Descreva nas observações do orçamento o que está incluído na permuta.</div>
              ) : null}
            </div>
            <footer className="modal-footer">
              <div className="sticky-actions">
                <button type="button" className="ghost-action" onClick={fecharModalPagamento}>Fechar</button>
                {!orcamentoBloqueado ? <button type="button" className="primary-action" onClick={confirmarModalPagamento}>OK</button> : null}
              </div>
            </footer>
          </article>
        </div>
      ) : null}

      {modalDistratoAberto && distratoDraft ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell distrato-modal">
            <header className="modal-header">
              <div><span className="page-eyebrow">Contrato #{distratoDraft.contratoId}</span><h2>{distratoDraft.distratoId ? "Editar distrato" : "Gerar distrato"}</h2><p>{distratoDraft.distratoId ? "Revise os dados e gere uma nova versão corrigida. A anterior será preservada." : "Responda às perguntas para calcular e preencher o documento."}</p></div>
              <button type="button" className="icon-only" onClick={() => { setModalDistratoAberto(false); setDistratoDraft(null); }}><X size={20}/></button>
            </header>
            <div className="modal-body distrato-modal-body">
              <section className="distrato-section">
                <h3>1. Multa contratual</h3>
                <label className="distrato-question"><span>A multa de 10% será dispensada? *</span><select value={distratoDraft.multaDispensada} onChange={(e) => setDistratoDraft({ ...distratoDraft, multaDispensada: e.target.value as DistratoDraft["multaDispensada"] })}><option value="">Selecione</option><option value="SIM">Sim, dispensar</option><option value="NAO">Não, calcular 10%</option></select></label>
                <p className="distrato-help">Quando não for dispensada, a multa é calculada sobre o valor dos procedimentos que faltam fazer.</p>
              </section>

              <section className="distrato-section">
                <h3>2. Procedimentos contratados</h3>
                <div className="distrato-contract-total"><span>Valor total do contrato</span><strong>{formatarMoeda(distratoDraft.valorContrato)}</strong></div>
                <p className="distrato-help">Classifique o que foi realizado. Quando todos forem marcados como feitos integralmente, o valor executado será exatamente o total do contrato.</p>
                <div className="distrato-bulk-actions">
                  <button type="button" className="ghost-action" onClick={() => setDistratoDraft({ ...distratoDraft, itens: distratoDraft.itens.map((item) => ({ ...item, situacao: "INTEGRAL", percentual: "" })) })}>Tratamento integral</button>
                  <button type="button" className="ghost-action" onClick={() => setDistratoDraft({ ...distratoDraft, itens: distratoDraft.itens.map((item) => ({ ...item, situacao: "NAO_FEITO", percentual: "" })) })}>Nenhum procedimento feito</button>
                </div>
                <div className="distrato-procedure-list">
                  {distratoDraft.itens.map((item) => (
                    <article key={item.id} className="distrato-procedure-row">
                      <div><strong>{item.procedimento}</strong><span>{item.regiao ? `Elemento / região: ${item.regiao}` : "Sem elemento ou região"}</span></div>
                      <select value={item.situacao} onChange={(e) => atualizarItemDistrato(item.id, "situacao", e.target.value)}><option value="">Selecione</option><option value="INTEGRAL">Feito integralmente</option><option value="PARCIAL">Feito parcialmente</option><option value="NAO_FEITO">Não foi feito</option></select>
                      {item.situacao === "PARCIAL" ? <label><span>% executada</span><input type="number" min="1" max="99" value={item.percentual} onChange={(e) => atualizarItemDistrato(item.id, "percentual", e.target.value)} /></label> : null}
                    </article>
                  ))}
                </div>
              </section>

              <section className="distrato-section">
                <h3>3. Dados financeiros e devolução</h3>
                <label className="distrato-zero-balance"><input type="checkbox" checked={distratoDraft.quitacaoSemSaldo} onChange={(e) => setDistratoDraft({ ...distratoDraft, quitacaoSemSaldo: e.target.checked, multaDispensada: e.target.checked ? "SIM" : distratoDraft.multaDispensada })}/><span>Encerrar por acordo sem saldo a pagar ou devolver</span></label>
                <div className="distrato-grid">
                  <label><span>Valor total pago *</span><input value={distratoDraft.valorPago} onChange={(e) => setDistratoDraft({ ...distratoDraft, valorPago: formatarMoedaInput(e.target.value) })}/></label>
                  {!distratoDraft.quitacaoSemSaldo ? <><label><span>Quantidade de parcelas *</span><input type="number" min="1" value={distratoDraft.quantidadeParcelas} onChange={(e) => setDistratoDraft({ ...distratoDraft, quantidadeParcelas: e.target.value })}/></label>
                  <label><span>Valor de cada parcela</span><input value={distratoDraft.valorParcela} onChange={(e) => setDistratoDraft({ ...distratoDraft, valorParcela: formatarMoedaInput(e.target.value) })} placeholder="R$ 0,00" /></label>
                  <label><span>Dia fixo de vencimento</span><input type="number" min="1" max="31" value={distratoDraft.diaVencimento} onChange={(e) => setDistratoDraft({ ...distratoDraft, diaVencimento: e.target.value })} placeholder="Ex.: 27" /></label>
                  <label><span>Forma de pagamento/devolução *</span><select value={distratoDraft.formaPagamento} onChange={(e) => setDistratoDraft({ ...distratoDraft, formaPagamento: e.target.value })}><option value="PIX">PIX</option><option value="DINHEIRO">Dinheiro</option><option value="ESTORNO DE CARTÃO DE CRÉDITO">Estorno de cartão</option><option value="BOLETO">Boleto</option><option value="TRANSFERÊNCIA BANCÁRIA">Transferência bancária</option></select></label>
                  {distratoDraft.formaPagamento === "PIX" ? <label><span>Chave PIX do paciente *</span><input value={distratoDraft.chavePix} onChange={(e) => setDistratoDraft({ ...distratoDraft, chavePix: e.target.value })} placeholder="CPF, telefone, e-mail ou chave aleatória" /></label> : null}
                  <label><span>Início dos pagamentos *</span><input type="date" value={distratoDraft.dataInicioPagamentos} onChange={(e) => setDistratoDraft({ ...distratoDraft, dataInicioPagamentos: e.target.value })}/></label></> : null}
                  <label><span>Data do distrato *</span><input type="date" value={distratoDraft.dataDistrato} onChange={(e) => setDistratoDraft({ ...distratoDraft, dataDistrato: e.target.value })}/></label>
                </div>
                {resumoDistrato ? <div className="distrato-summary"><div><span>Executado</span><strong>{formatarMoeda(resumoDistrato.executado)}</strong></div><div><span>Falta fazer</span><strong>{formatarMoeda(resumoDistrato.naoExecutado)}</strong></div><div><span>Multa</span><strong>{formatarMoeda(resumoDistrato.multa)}</strong></div><div><span>{resumoDistrato.resultado >= 0 ? "A devolver" : "A receber"}</span><strong>{formatarMoeda(Math.abs(resumoDistrato.resultado))}</strong></div></div> : null}
              </section>

              <section className="distrato-section">
                <h3>4. Dados obrigatórios do documento</h3>
                <div className="distrato-grid">
                  <label><span>Nome completo *</span><input value={distratoDraft.pacienteNome} onChange={(e) => setDistratoDraft({ ...distratoDraft, pacienteNome: e.target.value })}/></label>
                  <label><span>Sexo *</span><select value={distratoDraft.sexo} onChange={(e) => setDistratoDraft({ ...distratoDraft, sexo: e.target.value })}><option value="">Selecione</option><option value="Feminino">Feminino</option><option value="Masculino">Masculino</option></select></label>
                  <label><span>Data de nascimento *</span><input type="date" value={distratoDraft.dataNascimento} onChange={(e) => setDistratoDraft({ ...distratoDraft, dataNascimento: e.target.value })}/></label>
                  <label><span>CPF *</span><input value={distratoDraft.cpf} onChange={(e) => setDistratoDraft({ ...distratoDraft, cpf: e.target.value })}/></label>
                  <label className="full"><span>Endereço completo *</span><textarea rows={2} value={distratoDraft.enderecoCompleto} onChange={(e) => setDistratoDraft({ ...distratoDraft, enderecoCompleto: e.target.value })}/></label>
                  {distratoDraft.menorIdade ? <><label><span>Responsável legal *</span><input value={distratoDraft.responsavel} onChange={(e) => setDistratoDraft({ ...distratoDraft, responsavel: e.target.value })}/></label><label><span>CPF do responsável *</span><input value={distratoDraft.cpfResponsavel} onChange={(e) => setDistratoDraft({ ...distratoDraft, cpfResponsavel: e.target.value })}/></label></> : null}
                </div>
              </section>
            </div>
            <footer className="modal-footer"><div className="sticky-actions"><button type="button" className="ghost-action" onClick={() => { setModalDistratoAberto(false); setDistratoDraft(null); }}>Cancelar</button><button type="button" className="primary-action" onClick={() => void salvarDistrato()} disabled={salvandoDistrato}>{salvandoDistrato ? "Gerando..." : distratoDraft.distratoId ? "Salvar nova versão em Word" : "Gerar distrato em Word"}</button></div></footer>
          </article>
        </div>
      ) : null}

      {aprovarOrcamentoId ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell modal-shell-confirm">
            <header className="modal-header"><div><span className="page-eyebrow">Aprovação</span><h2>Este contrato precisa de nota fiscal?</h2></div><button type="button" className="icon-only" onClick={() => setAprovarOrcamentoId(null)}><X size={20}/></button></header>
            <div className="modal-body confirm-modal-body">
              <label className="full"><span>NF? *</span><select value={nfAprovacao} onChange={(e) => setNfAprovacao(e.target.value as "" | "SIM" | "NAO")}><option value="">Selecione</option><option value="SIM">Sim</option><option value="NAO">Não</option></select></label>
            </div>
            <footer className="modal-footer"><div className="sticky-actions"><button type="button" className="ghost-action" onClick={() => setAprovarOrcamentoId(null)}>Cancelar</button><button type="button" className="primary-action" onClick={() => { if (!nfAprovacao) { setErro("Informe se este contrato precisa de NF."); return; } void aprovarOrcamento(aprovarOrcamentoId, undefined, nfAprovacao === "SIM"); }} disabled={alterandoStatusOrcamentoId === aprovarOrcamentoId}>Confirmar aprovação</button></div></footer>
          </article>
        </div>
      ) : null}

      {reaprovarOrcamentoId ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell modal-shell-confirm budget-reapproval-modal">
            <header className="modal-header"><div><span className="page-eyebrow">Reaprovação</span><h2>Como esta alteração deve entrar nas vendas?</h2></div><button type="button" className="icon-only" onClick={() => setReaprovarOrcamentoId(null)}><X size={20}/></button></header>
            <div className="modal-body confirm-modal-body">
              <div className="budget-reapproval-options">
                <button type="button" className={tipoReaprovacao === "ALTERACAO" ? "active" : ""} onClick={() => setTipoReaprovacao("ALTERACAO")}><strong>Apenas alteração contratual</strong><span>Não soma valor, quantidade de vendas nem comissão.</span></button>
                <button type="button" className={tipoReaprovacao === "NOVA" ? "active" : ""} onClick={() => setTipoReaprovacao("NOVA")}><strong>Nova venda</strong><span>Conta o valor total do contrato e uma nova venda.</span></button>
                <button type="button" className={tipoReaprovacao === "ACRESCIMO" ? "active" : ""} onClick={() => setTipoReaprovacao("ACRESCIMO")}><strong>Acréscimo ao contrato</strong><span>Soma somente o valor novo, sem contar outro contrato.</span></button>
              </div>
              {tipoReaprovacao === "ACRESCIMO" ? <label className="budget-reapproval-value"><span>Valor do acréscimo</span><input value={valorAcrescimoReaprovacao} onChange={(e) => setValorAcrescimoReaprovacao(formatarMoedaInput(e.target.value))} placeholder="R$ 0,00" inputMode="numeric"/></label> : null}
              <label className="budget-reapproval-value"><span>NF? *</span><select value={nfAprovacao} onChange={(e) => setNfAprovacao(e.target.value as "" | "SIM" | "NAO")}><option value="">Selecione</option><option value="SIM">Sim</option><option value="NAO">Não</option></select></label>
            </div>
            <footer className="modal-footer"><div className="sticky-actions"><button type="button" className="ghost-action" onClick={() => setReaprovarOrcamentoId(null)}>Cancelar</button><button type="button" className="primary-action" onClick={() => void confirmarReaprovacao()} disabled={alterandoStatusOrcamentoId === reaprovarOrcamentoId}>Confirmar reaprovação</button></div></footer>
          </article>
        </div>
      ) : null}

      {confirmarDesaprovarId ? (
        <div className="overlay" role="presentation">
          <article className="modal-shell modal-shell-confirm">
            <header className="modal-header">
              <div>
                <h2>Desaprovar orçamento</h2>
              </div>
              <button type="button" className="icon-only" onClick={() => setConfirmarDesaprovarId(null)}>
                <X size={20} />
              </button>
            </header>
            <div className="modal-body confirm-modal-body">
              <div className="confirm-modal-copy">
                <strong>Tem certeza que deseja prosseguir?</strong>
                <p>Ao desaprovar, o orçamento volta para o estado em aberto e poderá ser editado novamente.</p>
              </div>
            </div>
            <footer className="modal-footer">
              <div className="sticky-actions">
                <button type="button" className="ghost-action" onClick={() => setConfirmarDesaprovarId(null)}>Fechar</button>
                <button type="button" className="primary-action" onClick={desaprovarOrcamento} disabled={!usuarioPodeAprovarOrcamentoComPermissao}>Confirmar</button>
              </div>
            </footer>
          </article>
        </div>
      ) : null}

    </section>
  );
}

