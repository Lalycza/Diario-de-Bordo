import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, Search, Sparkles, FolderKanban, CalendarDays, MessageCircle, ShieldCheck, History } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useRole } from "@/lib/useRole";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/lz-inteligencia")({
  head: () => ({
    meta: [
      { title: "LZ Inteligência | IMPLANTA" },
      { name: "description", content: "Assistente consultivo para localizar projetos e consultar informações do IMPLANTA." },
    ],
  }),
  component: LzInteligenciaPage,
});

type Project = {
  id: string;
  cliente: string | null;
  name: string | null;
  descricao: string | null;
  analista: string | null;
  responsavel: string | null;
  status: string | null;
  progress: number | null;
  data_inicio: string | null;
  previsao_conclusao: string | null;
  data_entrega_original: string | null;
  finalized: boolean | null;
  arquivado: boolean | null;
  project_type: string | null;
  client_id: string | null;
};

function formatDate(value: string | null) {
  if (!value) return "Não informada";
  const [year, month, day] = value.slice(0, 10).split("-");
  return day && month && year ? `${day}/${month}/${year}` : value;
}

function LzInteligenciaPage() {
  const { user } = Route.useRouteContext();
  const { isAnalista, isCliente } = useRole();
  const [question, setQuestion] = useState("");
  const [submittedQuestion, setSubmittedQuestion] = useState("");
  const [history, setHistory] = useState<Array<{ question: string; at: string }>>([]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(`lz-inteligencia-history:${user.id}`);
      const parsed = stored ? JSON.parse(stored) : [];
      if (Array.isArray(parsed)) {
        setHistory(parsed.filter((item): item is { question: string; at: string } =>
          item && typeof item.question === "string" && typeof item.at === "string"
        ).slice(0, 20));
      }
    } catch {
      setHistory([]);
    }
  }, [user.id]);

  const profileQuery = useQuery({
    queryKey: ["lz-inteligencia-profile", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("name, email, client_id")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const projectsQuery = useQuery({
    queryKey: ["lz-inteligencia-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("id, name, cliente, descricao, analista, responsavel, status, progress, data_inicio, previsao_conclusao, data_entrega_original, finalized, arquivado, project_type, client_id")
        .eq("arquivado", false)
        .order("cliente", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Project[];
    },
  });

  const visibleProjects = useMemo(() => {
    let projects = projectsQuery.data ?? [];
    if (isAnalista) {
      const name = profileQuery.data?.name?.trim().toLocaleLowerCase("pt-BR");
      const email = profileQuery.data?.email?.trim().toLocaleLowerCase("pt-BR");
      projects = projects.filter((project) => {
        const analyst = project.analista?.trim().toLocaleLowerCase("pt-BR");
        return Boolean(analyst && ((name && analyst === name) || (email && analyst === email)));
      });
    }
    if (isCliente) {
      const clientId = profileQuery.data?.client_id;
      projects = clientId ? projects.filter((project) => project.client_id === clientId) : [];
    }
    return projects;
  }, [projectsQuery.data, profileQuery.data, isAnalista, isCliente]);

  const normalizedQuestion = submittedQuestion.trim().toLocaleLowerCase("pt-BR");
  const results = useMemo(() => {
    if (!normalizedQuestion) return [];
    const ignored = new Set(["como", "esta", "está", "implantacao", "implantação", "da", "de", "do", "dos", "das", "o", "a", "os", "as", "um", "uma", "projeto", "projetos", "localize", "buscar", "encontre", "resumo", "situacao", "situação", "andamento", "carteira", "minha", "meus", "todos", "todas", "qual", "quais", "para", "por", "sobre"]);
    const terms = normalizedQuestion.split(/\s+/).filter((term) => term.length > 1 && !ignored.has(term));
    return visibleProjects.filter((project) => {
      const searchable = [
        project.cliente,
        project.descricao,
        project.analista,
        project.responsavel,
        project.status,
        project.project_type,
      ].filter(Boolean).join(" ").toLocaleLowerCase("pt-BR");
      return terms.length > 0 && terms.every((term) => searchable.includes(term));
    }).slice(0, 12);
  }, [visibleProjects, normalizedQuestion]);

  const isSummaryQuestion = /resumo|situa[cç][aã]o|andamento|como est[aá]|status|carteira/.test(normalizedQuestion);
  const isPortfolioQuestion = /carteira|todos os projetos|projetos em andamento|vis[aã]o geral/.test(normalizedQuestion);

  function ask(value = question) {
    const clean = value.trim();
    if (!clean) return;
    setQuestion(clean);
    setSubmittedQuestion(clean);
    setHistory((current) => {
      const next = [{ question: clean, at: new Date().toISOString() }, ...current.filter((item) => item.question !== clean)].slice(0, 20);
      try { window.localStorage.setItem(`lz-inteligencia-history:${user.id}`, JSON.stringify(next)); } catch { /* histórico local indisponível */ }
      return next;
    });
  }

  const portfolioCount = visibleProjects.length;
  const finalizedCount = visibleProjects.filter((project) => project.finalized).length;
  const activeCount = portfolioCount - finalizedCount;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="bg-[#173B66] px-5 py-6 text-white sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-white/10">
              <Bot className="size-7" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-blue-100">Assistente do IMPLANTA</p>
              <h1 className="text-2xl font-semibold">LZ Inteligência</h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-50">
            Encontre projetos e consulte um resumo objetivo da carteira usando as informações disponíveis no seu acesso.
          </p>
        </div>

        <div className="space-y-4 p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="size-5" />
            </div>
            <div>
              <p className="font-medium">Olá! Como posso ajudar?</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Experimente buscar pelo nome do cliente, projeto, analista ou responsável.
              </p>
            </div>
          </div>

          <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(event) => { event.preventDefault(); ask(); }}>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ex.: Como está a implantação da Esfera?"
                className="h-11 pl-9"
                aria-label="Pergunte à LZ Inteligência"
              />
            </div>
            <Button type="submit" className="h-11 gap-2" disabled={!question.trim()}>
              <MessageCircle className="size-4" /> Consultar
            </Button>
          </form>

          {history.length ? (
            <div className="rounded-lg border bg-muted/20 p-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <History className="size-3.5" /> Consultas recentes neste dispositivo
              </div>
              <div className="flex flex-wrap gap-2">
                {history.slice(0, 5).map((item) => (
                  <Button key={item.at + item.question} type="button" variant="ghost" size="sm" className="max-w-full justify-start truncate" onClick={() => ask(item.question)}>
                    {item.question}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {["Localize o projeto Esfera", "Resumo da carteira", "Projetos da minha carteira"].map((suggestion) => (
              <Button key={suggestion} type="button" variant="outline" size="sm" onClick={() => ask(suggestion)}>
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Projetos visíveis</p>
          <p className="mt-1 text-2xl font-semibold">{projectsQuery.isLoading || profileQuery.isLoading ? "—" : portfolioCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Não finalizados</p>
          <p className="mt-1 text-2xl font-semibold">{projectsQuery.isLoading || profileQuery.isLoading ? "—" : activeCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Finalizados</p>
          <p className="mt-1 text-2xl font-semibold">{projectsQuery.isLoading || profileQuery.isLoading ? "—" : finalizedCount}</p>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-primary" />
          <h2 className="font-semibold">Consulta segura e transparente</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Esta primeira versão faz consultas estruturadas diretamente ao IMPLANTA, respeitando as permissões existentes. Nenhum dado é enviado a serviços externos de IA e não há consumo de créditos ou cobrança.
        </p>
      </section>

      {projectsQuery.isLoading || profileQuery.isLoading ? (
        <p className="text-sm text-muted-foreground">Consultando os projetos disponíveis...</p>
      ) : projectsQuery.isError || profileQuery.isError ? (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Não foi possível consultar os projetos agora. Tente novamente mais tarde.
        </p>
      ) : submittedQuestion ? (
        <section className="space-y-3" aria-live="polite">
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="text-xs font-medium text-muted-foreground">Sua pergunta</p>
            <p className="mt-1 text-sm">{submittedQuestion}</p>
          </div>

          {isPortfolioQuestion ? (
            <div className="rounded-xl border bg-card p-5">
              <h2 className="font-semibold">Resumo da carteira visível</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Você tem acesso de consulta a {portfolioCount} projeto(s): {activeCount} não finalizado(s) e {finalizedCount} finalizado(s).
              </p>
            </div>
          ) : results.length ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">{results.length} projeto(s) encontrado(s) na sua área de acesso.</p>
              {results.map((project) => (
                <article key={project.id} className="rounded-xl border bg-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-semibold">{project.cliente || project.name || "Projeto sem nome de cliente"}</h2>
                      {project.descricao ? <p className="mt-1 text-sm text-muted-foreground">{project.descricao}</p> : null}
                    </div>
                    <span className="rounded-full border px-2.5 py-1 text-xs">{project.finalized ? "Finalizado" : project.status || "Em andamento"}</span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div><p className="text-xs text-muted-foreground">Progresso registrado</p><p className="mt-1 font-medium">{project.progress ?? 0}%</p></div>
                    <div><p className="text-xs text-muted-foreground">Analista</p><p className="mt-1 font-medium">{project.analista || "Não informado"}</p></div>
                    <div><p className="text-xs text-muted-foreground">Início</p><p className="mt-1 font-medium">{formatDate(project.data_inicio)}</p></div>
                    <div><p className="text-xs text-muted-foreground">Previsão</p><p className="mt-1 font-medium">{formatDate(project.previsao_conclusao)}</p></div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <p className="text-xs text-muted-foreground">Resumo baseado nos campos cadastrados do projeto; não substitui a conferência do MAPA.</p>
                    <Button asChild variant="outline" size="sm">
                      <Link to="/projeto/$projectId/cronograma" params={{ projectId: project.id }}>Abrir projeto</Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border bg-card p-6 text-center">
              <FolderKanban className="mx-auto size-8 text-muted-foreground" />
              <h2 className="mt-2 font-medium">Nenhum projeto localizado</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Não encontrei correspondência entre os termos informados e os projetos que seu perfil pode consultar. Tente outro nome ou palavra-chave.
              </p>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Consulta realizada em {new Date().toLocaleString("pt-BR")}. {isSummaryQuestion ? "Os dados apresentados são um resumo dos registros disponíveis." : "Os resultados são correspondências por palavras-chave."}
          </p>
        </section>
      ) : (
        <section className="rounded-xl border border-dashed p-6 text-center">
          <CalendarDays className="mx-auto size-7 text-muted-foreground" />
          <h2 className="mt-2 font-medium">Pronta para consultar</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Faça uma pergunta para localizar projetos ou obter um resumo das informações disponíveis.
          </p>
        </section>
      )}
    </div>
  );
}
