
const API = "/api/v1";

const form = document.getElementById("formBusca");
const pesquisa = document.getElementById("pesquisa");
const categoria = document.getElementById("categoria");
const resultados = document.getElementById("resultados");
const mensagem = document.getElementById("mensagem");
const tituloResultados = document.getElementById("tituloResultados");
const anterior = document.getElementById("anterior");
const proximo = document.getElementById("proximo");
const paginaAtual = document.getElementById("paginaAtual");
const painelDetalhes = document.getElementById("painelDetalhes");
const conteudoDetalhes = document.getElementById("conteudoDetalhes");
const fecharDetalhes = document.getElementById("fecharDetalhes");

const nomesCategorias = {
    boss: "Chefes",
    character: "Personagens e inimigos",
    area: "Regiões",
    charm: "Amuletos",
    skill: "Habilidades"
};

let proximaUrl = null;
let anteriorUrl = null;
let numeroPagina = 1;
let requisicaoAtual = 0;

// Cria a URL inicial da pesquisa//
function criarUrlInicial() {
    const parametros = new URLSearchParams({
        limit: "20",
        game: "hk"
    });

    const termo = pesquisa.value.trim();

    if (termo) {
        parametros.set("search", termo);
    }

    return `${API}/${categoria.value}?${parametros.toString()}`;
}

// Busca os dados da API//
async function buscarDados(url = criarUrlInicial()) {
    const idRequisicao = ++requisicaoAtual;

    mensagem.textContent = "Carregando...";
    resultados.replaceChildren();

    painelDetalhes.hidden = true;

    anterior.disabled = true;
    proximo.disabled = true;

    tituloResultados.textContent = nomesCategorias[categoria.value];

    try {
        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP ${resposta.status}`);
        }

        const dados = await resposta.json();

        if (idRequisicao !== requisicaoAtual) return;

        console.log("Resposta da API:", dados);

        const lista = Array.isArray(dados)
            ? dados
            : dados.results ?? [];

        proximaUrl = dados.next ?? null;
        anteriorUrl = dados.previous ?? null;

        if (!lista.length) {
            mensagem.textContent = "Nenhum resultado encontrado.";
        } else {
            mensagem.textContent = Array.isArray(dados)
                ? `${lista.length} resultados encontrados`
                : `${dados.count ?? lista.length} resultados encontrados`;

            mostrarResultados(lista);
        }

        anterior.disabled = !anteriorUrl;
        proximo.disabled = !proximaUrl;

        paginaAtual.textContent = `Página ${numeroPagina}`;

    } catch (erro) {
        if (idRequisicao !== requisicaoAtual) return;

        mensagem.textContent = "Não foi possível carregar os dados.";

        console.error("Erro ao consultar a HallownestAPI:", erro);
    }
}

//-Cria os cards dos resultados-//
function mostrarResultados(lista) {
    resultados.replaceChildren();

    lista.forEach((item) => {
        const card = document.createElement("article");
        card.className = "card";

        const nome = document.createElement("h3");
        nome.textContent = item.name ?? item.slug ?? "Sem nome";

        const resumo = document.createElement("p");

        if (item.area?.name) {
            resumo.textContent = `Região: ${item.area.name}`;
        } else {
            resumo.textContent = item.summary
                ?? item.kind
                ?? "Consulte os detalhes para ver mais informações.";
        }

        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = "Ver detalhes";

        botao.addEventListener("click", () => {
            buscarDetalhes(item);
        });

        card.append(nome, resumo, botao);
        resultados.appendChild(card);
    });
}

//-Busca os detalhes de um registro-//
async function buscarDetalhes(item) {
    if (!item.slug) {
        mostrarObjetoDetalhes(item);
        return;
    }

    painelDetalhes.hidden = false;
    conteudoDetalhes.textContent = "Carregando detalhes...";

    painelDetalhes.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {
        const resposta = await fetch(
            `${API}/${categoria.value}/${encodeURIComponent(item.slug)}`
        );

        if (!resposta.ok) {
            throw new Error(`Erro HTTP ${resposta.status}`);
        }

        const dados = await resposta.json();

        mostrarObjetoDetalhes(dados);

    } catch (erro) {
        conteudoDetalhes.textContent =
            "Não foi possível carregar os detalhes deste registro.";

        console.error("Erro ao carregar detalhes:", erro);
    }
}

//-Exibe as informações completas de um registro-//
function mostrarObjetoDetalhes(item) {
    conteudoDetalhes.replaceChildren();

    const titulo = document.createElement("h3");
    titulo.textContent = item.name ?? item.slug ?? "Detalhes";

    conteudoDetalhes.appendChild(titulo);

    const imagemUrl =
        item.image?.url ??
        item.imageUrl ??
        item.image_url;

    if (
        typeof imagemUrl === "string" &&
        /^https:\/\//i.test(imagemUrl)
    ) {
        const imagem = document.createElement("img");

        imagem.src = imagemUrl;
        imagem.alt = item.name
            ? `Imagem de ${item.name}`
            : "Imagem do registro";

        imagem.loading = "lazy";

        conteudoDetalhes.appendChild(imagem);
    }

    const camposIgnorados = new Set([
        "name",
        "slug",
        "image",
        "imageUrl",
        "image_url"
    ]);

    Object.entries(item).forEach(([chave, valor]) => {
        if (
            camposIgnorados.has(chave) ||
            valor === null ||
            valor === undefined ||
            typeof valor === "object"
        ) {
            return;
        }

        const paragrafo = document.createElement("p");

        const rotulo = document.createElement("strong");
        rotulo.textContent = `${chave}: `;

        paragrafo.append(
            rotulo,
            document.createTextNode(String(valor))
        );

        conteudoDetalhes.appendChild(paragrafo);
    });

    //-Exibe também os campos que possuem objetos-//
    [
        "area",
        "hp",
        "location",
        "effect",
        "rewards",
        "phases"
    ].forEach((chave) => {
        const valor = item[chave];

        if (valor === undefined || valor === null) return;

        const paragrafo = document.createElement("p");

        paragrafo.textContent =
            `${chave}: ${JSON.stringify(valor)}`;

        conteudoDetalhes.appendChild(paragrafo);
    });
}

//-Evento de pesquisa-//
form.addEventListener("submit", (evento) => {
    evento.preventDefault();

    numeroPagina = 1;
    buscarDados();
});

//-Evento de mudança de categoria-//
categoria.addEventListener("change", () => {
    numeroPagina = 1;
    buscarDados();
});

//-Próxima página-//
proximo.addEventListener("click", () => {
    if (!proximaUrl) return;

    numeroPagina++;
    buscarDados(proximaUrl);
});

//-Página anterior-//
anterior.addEventListener("click", () => {
    if (!anteriorUrl) return;

    numeroPagina = Math.max(1, numeroPagina - 1);
    buscarDados(anteriorUrl);
});

//-Fechar detalhes-//
fecharDetalhes.addEventListener("click", () => {
    painelDetalhes.hidden = true;
});

//-Carrega os dados ao abrir a página-//
buscarDados();
