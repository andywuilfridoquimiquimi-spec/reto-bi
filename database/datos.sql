-- Respaldo del reto ETL (tablas resultado_integrado, parametros_escenario, metricas_etl).
-- Generado con pgAdmin / pg_dump 18.6. Se retiraron los meta-comandos restrict/unrestrict de pg_dump 18 y SET transaction_timeout (solo PG17+) para compatibilidad con PostgreSQL 14+.

--
-- PostgreSQL database dump
--


-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-11-29 11:02:29

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 221 (class 1259 OID 16708)
-- Name: metricas_etl; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.metricas_etl (
    escenario text NOT NULL,
    fichas_crudas integer,
    duplicados_detectados integer,
    repos_unicos integer,
    archivos_json integer,
    releases integer,
    union_verificada integer,
    sin_paquete_pypi integer,
    paquete_no_verificable integer,
    filas_resultado integer
);


ALTER TABLE public.metricas_etl OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16687)
-- Name: parametros_escenario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.parametros_escenario (
    escenario text NOT NULL,
    min_estrellas integer NOT NULL,
    min_releases integer NOT NULL,
    ventana_dias integer NOT NULL,
    fecha_referencia timestamp with time zone NOT NULL
);


ALTER TABLE public.parametros_escenario OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 16699)
-- Name: resultado_integrado; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.resultado_integrado (
    escenario text NOT NULL,
    clave_github text NOT NULL,
    url_repo text,
    estrellas integer,
    estado_union text,
    paquete_pypi text,
    releases_total integer,
    releases_12m integer,
    dias_desde_ultimo integer,
    releases_por_mes numeric(6,2)
);


ALTER TABLE public.resultado_integrado OWNER TO postgres;

--
-- TOC entry 5018 (class 0 OID 16708)
-- Dependencies: 221
-- Data for Name: metricas_etl; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.metricas_etl (escenario, fichas_crudas, duplicados_detectados, repos_unicos, archivos_json, releases, union_verificada, sin_paquete_pypi, paquete_no_verificable, filas_resultado) FROM stdin;
base	60	0	60	9786	2608	24	20	16	60
cambia_decision	60	0	60	9786	2608	24	20	16	60
conserva_decision	61	1	60	9786	2608	24	20	16	60
\.


--
-- TOC entry 5016 (class 0 OID 16687)
-- Dependencies: 219
-- Data for Name: parametros_escenario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.parametros_escenario (escenario, min_estrellas, min_releases, ventana_dias, fecha_referencia) FROM stdin;
base	5000	6	365	2026-11-18 19:57:26.384921-05
cambia_decision	5000	6	365	2026-11-18 19:57:26.384921-05
conserva_decision	5000	6	365	2026-11-18 19:57:26.384921-05
\.


--
-- TOC entry 5017 (class 0 OID 16699)
-- Dependencies: 220
-- Data for Name: resultado_integrado; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.resultado_integrado (escenario, clave_github, url_repo, estrellas, estado_union, paquete_pypi, releases_total, releases_12m, dias_desde_ultimo, releases_por_mes) FROM stdin;
base	browser-use/browser-use	https://github.com/browser-use/browser-use	121446	verificado	browser-use	151	53	2	4.41
base	d4vinci/scrapling	https://github.com/D4Vinci/Scrapling	104207	verificado	scrapling	55	23	14	1.92
base	unclecode/crawl4ai	https://github.com/unclecode/crawl4ai	87536	verificado	crawl4ai	73	13	35	1.08
base	scrapy/scrapy	https://github.com/scrapy/scrapy	65475	verificado	scrapy	116	11	12	0.92
base	dgtlmoon/changedetection.io	https://github.com/dgtlmoon/changedetection.io	35895	paquete_no_verificable	\N	\N	\N	\N	\N
base	cloakhq/cloakbrowser	https://github.com/CloakHQ/CloakBrowser	32976	verificado	cloakbrowser	84	84	8	7.00
base	scrapegraphai/scrapegraph-ai	https://github.com/ScrapeGraphAI/Scrapegraph-ai	32850	paquete_no_verificable	\N	\N	\N	\N	\N
base	evil0ctal/douyin_tiktok_download_api	https://github.com/Evil0ctal/Douyin_TikTok_Download_API	21484	sin_paquete_pypi	\N	\N	\N	\N	\N
base	modsetter/surfsense	https://github.com/MODSetter/SurfSense	16891	sin_paquete_pypi	\N	\N	\N	\N	\N
base	yusufkaraaslan/skill_seekers	https://github.com/yusufkaraaslan/Skill_Seekers	15342	verificado	skill-seekers	30	28	49	2.33
base	seleniumbase/seleniumbase	https://github.com/seleniumbase/SeleniumBase	13267	verificado	seleniumbase	1228	116	2	9.66
base	apify/crawlee-python	https://github.com/apify/crawlee-python	9680	verificado	crawlee	214	161	1	13.41
base	mherrmann/helium	https://github.com/mherrmann/helium	8335	verificado	helium	35	6	27	0.50
base	alirezamika/autoscraper	https://github.com/alirezamika/autoscraper	8098	verificado	autoscraper	16	0	1585	0.00
base	adbar/trafilatura	https://github.com/adbar/trafilatura	7148	verificado	trafilatura	54	4	43	0.33
base	lexiforest/curl_cffi	https://github.com/lexiforest/curl_cffi	6894	verificado	curl-cffi	102	26	23	2.17
base	browser-act/skills	https://github.com/browser-act/skills	6374	paquete_no_verificable	\N	\N	\N	\N	\N
base	snooppr/snoop	https://github.com/snooppr/snoop	4070	paquete_no_verificable	\N	\N	\N	\N	\N
base	3441293738/creatorhub	https://github.com/3441293738/creatorhub	3667	sin_paquete_pypi	\N	\N	\N	\N	\N
base	oxylabs/amazon-scraper	https://github.com/oxylabs/amazon-scraper	3426	paquete_no_verificable	\N	\N	\N	\N	\N
base	vibheksoni/stealth-browser-mcp	https://github.com/vibheksoni/stealth-browser-mcp	3379	paquete_no_verificable	\N	\N	\N	\N	\N
base	oxylabs/how-to-scrape-amazon-product-data	https://github.com/oxylabs/how-to-scrape-amazon-product-data	3260	sin_paquete_pypi	\N	\N	\N	\N	\N
base	vladkens/twscrape	https://github.com/vladkens/twscrape	2976	verificado	twscrape	32	8	12	0.67
base	oxylabs/how-to-scrape-google-trends	https://github.com/oxylabs/how-to-scrape-google-trends	2915	sin_paquete_pypi	\N	\N	\N	\N	\N
base	oss-invisible/playwright	https://github.com/oss-invisible/playwright	2599	paquete_no_verificable	\N	\N	\N	\N	\N
base	mahanaicoach/google-maps-scraper-kit	https://github.com/Mahanaicoach/google-maps-scraper-kit	2531	sin_paquete_pypi	\N	\N	\N	\N	\N
base	lorien/grab	https://github.com/lorien/grab	2462	verificado	grab	124	0	426	0.00
base	oxylabs/how-to-scrape-google-scholar	https://github.com/oxylabs/how-to-scrape-google-scholar	2102	sin_paquete_pypi	\N	\N	\N	\N	\N
base	oxylabs/how-to-scrape-amazon-prices	https://github.com/oxylabs/how-to-scrape-amazon-prices	2093	sin_paquete_pypi	\N	\N	\N	\N	\N
base	lit26/finvizfinance	https://github.com/lit26/finvizfinance	1789	verificado	finvizfinance	69	7	0	0.58
base	oxylabs/how-to-scrape-google-jobs	https://github.com/oxylabs/how-to-scrape-google-jobs	1770	sin_paquete_pypi	\N	\N	\N	\N	\N
base	rushter/selectolax	https://github.com/rushter/selectolax	1717	verificado	selectolax	54	12	27	1.00
base	altimis/scweet	https://github.com/Altimis/Scweet	1665	verificado	scweet	29	12	27	1.00
base	kaliiiiiiiiii-vinyzu/patchright-python	https://github.com/Kaliiiiiiiiii-Vinyzu/patchright-python	1603	verificado	patchright	35	19	16	1.58
base	0x676e67/wreq-python	https://github.com/0x676e67/wreq-python	1523	verificado	wreq	12	12	44	1.00
base	tinyfish-io/agentql	https://github.com/tinyfish-io/agentql	1511	paquete_no_verificable	\N	\N	\N	\N	\N
base	oxylabs/how-to-scrape-google-finance	https://github.com/oxylabs/how-to-scrape-google-finance	1399	sin_paquete_pypi	\N	\N	\N	\N	\N
base	scrapfly/scrapfly-scrapers	https://github.com/scrapfly/scrapfly-scrapers	1132	sin_paquete_pypi	\N	\N	\N	\N	\N
base	anil-matcha/awesome-agent-apis	https://github.com/Anil-matcha/awesome-agent-apis	1071	sin_paquete_pypi	\N	\N	\N	\N	\N
base	runesleo/x-reader	https://github.com/runesleo/x-reader	989	sin_paquete_pypi	\N	\N	\N	\N	\N
base	juk1-gh/gpt-promo-scanner	https://github.com/JUk1-GH/gpt-promo-scanner	948	sin_paquete_pypi	\N	\N	\N	\N	\N
base	vprusso/youtube_tutorials	https://github.com/vprusso/youtube_tutorials	928	sin_paquete_pypi	\N	\N	\N	\N	\N
base	je-suis-tm/web-scraping	https://github.com/je-suis-tm/web-scraping	919	paquete_no_verificable	\N	\N	\N	\N	\N
base	oss-invisible/playwright_mcp	https://github.com/oss-invisible/playwright_mcp	870	paquete_no_verificable	\N	\N	\N	\N	\N
base	ttlns/selenium-driverless	https://github.com/ttlns/Selenium-Driverless	860	paquete_no_verificable	\N	\N	\N	\N	\N
base	tiliondev/fortress	https://github.com/tiliondev/fortress	808	paquete_no_verificable	\N	\N	\N	\N	\N
base	z0m31en7/uscrapper	https://github.com/z0m31en7/Uscrapper	801	sin_paquete_pypi	\N	\N	\N	\N	\N
base	serpapi/google-search-results-python	https://github.com/serpapi/google-search-results-python	763	verificado	google-search-results	41	0	1349	0.00
base	scrapegraphai/scrapecraft	https://github.com/ScrapeGraphAI/scrapecraft	731	paquete_no_verificable	\N	\N	\N	\N	\N
base	alecxe/scrapy-fake-useragent	https://github.com/alecxe/scrapy-fake-useragent	685	verificado	scrapy-fake-useragent	12	0	2286	0.00
base	everyinfra/everyinfra-agent-plugins	https://github.com/everyinfra/everyinfra-agent-plugins	607	sin_paquete_pypi	\N	\N	\N	\N	\N
base	shaikhsajid1111/social-media-profile-scrapers	https://github.com/shaikhsajid1111/social-media-profile-scrapers	589	sin_paquete_pypi	\N	\N	\N	\N	\N
base	jpjacobpadilla/stealth-requests	https://github.com/jpjacobpadilla/Stealth-Requests	571	verificado	stealth-requests	15	2	229	0.17
base	sansan0/bilibili-comment-analyzer	https://github.com/sansan0/bilibili-comment-analyzer	536	sin_paquete_pypi	\N	\N	\N	\N	\N
base	alexmathew/scrapple	https://github.com/AlexMathew/scrapple	507	paquete_no_verificable	\N	\N	\N	\N	\N
base	sangaline/wayback-machine-scraper	https://github.com/sangaline/wayback-machine-scraper	487	verificado	wayback-machine-scraper	6	0	2102	0.00
base	flairnlp/fundus	https://github.com/flairNLP/fundus	481	verificado	fundus	21	5	107	0.42
base	scrapehero-code/amazon-scraper	https://github.com/scrapehero-code/amazon-scraper	447	paquete_no_verificable	\N	\N	\N	\N	\N
base	roniemartinez/dude	https://github.com/roniemartinez/dude	427	paquete_no_verificable	\N	\N	\N	\N	\N
base	king04aman/all-in-one-python-projects	https://github.com/king04aman/All-In-One-Python-Projects	421	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	lit26/finvizfinance	https://github.com/lit26/finvizfinance	1789	verificado	finvizfinance	69	7	0	0.58
conserva_decision	oxylabs/how-to-scrape-google-jobs	https://github.com/oxylabs/how-to-scrape-google-jobs	1770	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	rushter/selectolax	https://github.com/rushter/selectolax	1717	verificado	selectolax	54	12	27	1.00
conserva_decision	altimis/scweet	https://github.com/Altimis/Scweet	1665	verificado	scweet	29	12	27	1.00
conserva_decision	kaliiiiiiiiii-vinyzu/patchright-python	https://github.com/Kaliiiiiiiiii-Vinyzu/patchright-python	1603	verificado	patchright	35	19	16	1.58
conserva_decision	0x676e67/wreq-python	https://github.com/0x676e67/wreq-python	1523	verificado	wreq	12	12	44	1.00
conserva_decision	tinyfish-io/agentql	https://github.com/tinyfish-io/agentql	1511	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	oxylabs/how-to-scrape-google-finance	https://github.com/oxylabs/how-to-scrape-google-finance	1399	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	scrapfly/scrapfly-scrapers	https://github.com/scrapfly/scrapfly-scrapers	1132	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	anil-matcha/awesome-agent-apis	https://github.com/Anil-matcha/awesome-agent-apis	1071	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	runesleo/x-reader	https://github.com/runesleo/x-reader	989	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	juk1-gh/gpt-promo-scanner	https://github.com/JUk1-GH/gpt-promo-scanner	948	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	vprusso/youtube_tutorials	https://github.com/vprusso/youtube_tutorials	928	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	je-suis-tm/web-scraping	https://github.com/je-suis-tm/web-scraping	919	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	oss-invisible/playwright_mcp	https://github.com/oss-invisible/playwright_mcp	870	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	ttlns/selenium-driverless	https://github.com/ttlns/Selenium-Driverless	860	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	tiliondev/fortress	https://github.com/tiliondev/fortress	808	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	z0m31en7/uscrapper	https://github.com/z0m31en7/Uscrapper	801	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	serpapi/google-search-results-python	https://github.com/serpapi/google-search-results-python	763	verificado	google-search-results	41	0	1349	0.00
conserva_decision	scrapegraphai/scrapecraft	https://github.com/ScrapeGraphAI/scrapecraft	731	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	alecxe/scrapy-fake-useragent	https://github.com/alecxe/scrapy-fake-useragent	685	verificado	scrapy-fake-useragent	12	0	2286	0.00
conserva_decision	everyinfra/everyinfra-agent-plugins	https://github.com/everyinfra/everyinfra-agent-plugins	607	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	shaikhsajid1111/social-media-profile-scrapers	https://github.com/shaikhsajid1111/social-media-profile-scrapers	589	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	jpjacobpadilla/stealth-requests	https://github.com/jpjacobpadilla/Stealth-Requests	571	verificado	stealth-requests	15	2	229	0.17
conserva_decision	sansan0/bilibili-comment-analyzer	https://github.com/sansan0/bilibili-comment-analyzer	536	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	alexmathew/scrapple	https://github.com/AlexMathew/scrapple	507	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	sangaline/wayback-machine-scraper	https://github.com/sangaline/wayback-machine-scraper	487	verificado	wayback-machine-scraper	6	0	2102	0.00
conserva_decision	flairnlp/fundus	https://github.com/flairNLP/fundus	481	verificado	fundus	21	5	107	0.42
conserva_decision	scrapehero-code/amazon-scraper	https://github.com/scrapehero-code/amazon-scraper	447	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	roniemartinez/dude	https://github.com/roniemartinez/dude	427	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	king04aman/all-in-one-python-projects	https://github.com/king04aman/All-In-One-Python-Projects	421	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	browser-use/browser-use	https://github.com/browser-use/browser-use	121446	verificado	browser-use	151	53	2	4.41
cambia_decision	d4vinci/scrapling	https://github.com/D4Vinci/Scrapling	104207	verificado	scrapling	55	23	14	1.92
cambia_decision	unclecode/crawl4ai	https://github.com/unclecode/crawl4ai	87536	verificado	crawl4ai	73	13	35	1.08
cambia_decision	scrapy/scrapy	https://github.com/scrapy/scrapy	65475	verificado	scrapy	116	11	12	0.92
cambia_decision	dgtlmoon/changedetection.io	https://github.com/dgtlmoon/changedetection.io	35895	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	cloakhq/cloakbrowser	https://github.com/CloakHQ/CloakBrowser	32976	verificado	cloakbrowser	84	84	8	7.00
cambia_decision	scrapegraphai/scrapegraph-ai	https://github.com/ScrapeGraphAI/Scrapegraph-ai	32850	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	evil0ctal/douyin_tiktok_download_api	https://github.com/Evil0ctal/Douyin_TikTok_Download_API	21484	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	modsetter/surfsense	https://github.com/MODSetter/SurfSense	16891	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	yusufkaraaslan/skill_seekers	https://github.com/yusufkaraaslan/Skill_Seekers	15342	verificado	skill-seekers	30	28	49	2.33
cambia_decision	seleniumbase/seleniumbase	https://github.com/seleniumbase/SeleniumBase	13267	verificado	seleniumbase	1228	116	2	9.66
cambia_decision	apify/crawlee-python	https://github.com/apify/crawlee-python	9680	verificado	crawlee	214	161	1	13.41
cambia_decision	mherrmann/helium	https://github.com/mherrmann/helium	8335	verificado	helium	35	6	27	0.50
cambia_decision	alirezamika/autoscraper	https://github.com/alirezamika/autoscraper	8098	verificado	autoscraper	16	0	1585	0.00
cambia_decision	adbar/trafilatura	https://github.com/adbar/trafilatura	7148	verificado	trafilatura	54	4	43	0.33
cambia_decision	lexiforest/curl_cffi	https://github.com/lexiforest/curl_cffi	6894	verificado	curl-cffi	102	26	23	2.17
cambia_decision	browser-act/skills	https://github.com/browser-act/skills	6374	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	snooppr/snoop	https://github.com/snooppr/snoop	4070	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	3441293738/creatorhub	https://github.com/3441293738/creatorhub	3667	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	oxylabs/amazon-scraper	https://github.com/oxylabs/amazon-scraper	3426	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	vibheksoni/stealth-browser-mcp	https://github.com/vibheksoni/stealth-browser-mcp	3379	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	oxylabs/how-to-scrape-amazon-product-data	https://github.com/oxylabs/how-to-scrape-amazon-product-data	3260	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	vladkens/twscrape	https://github.com/vladkens/twscrape	9000	verificado	twscrape	32	8	12	0.67
cambia_decision	oxylabs/how-to-scrape-google-trends	https://github.com/oxylabs/how-to-scrape-google-trends	2915	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	oss-invisible/playwright	https://github.com/oss-invisible/playwright	2599	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	mahanaicoach/google-maps-scraper-kit	https://github.com/Mahanaicoach/google-maps-scraper-kit	2531	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	lorien/grab	https://github.com/lorien/grab	2462	verificado	grab	124	0	426	0.00
cambia_decision	oxylabs/how-to-scrape-google-scholar	https://github.com/oxylabs/how-to-scrape-google-scholar	2102	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	oxylabs/how-to-scrape-amazon-prices	https://github.com/oxylabs/how-to-scrape-amazon-prices	2093	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	lit26/finvizfinance	https://github.com/lit26/finvizfinance	1789	verificado	finvizfinance	69	7	0	0.58
cambia_decision	oxylabs/how-to-scrape-google-jobs	https://github.com/oxylabs/how-to-scrape-google-jobs	1770	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	rushter/selectolax	https://github.com/rushter/selectolax	1717	verificado	selectolax	54	12	27	1.00
cambia_decision	altimis/scweet	https://github.com/Altimis/Scweet	1665	verificado	scweet	29	12	27	1.00
cambia_decision	kaliiiiiiiiii-vinyzu/patchright-python	https://github.com/Kaliiiiiiiiii-Vinyzu/patchright-python	1603	verificado	patchright	35	19	16	1.58
cambia_decision	0x676e67/wreq-python	https://github.com/0x676e67/wreq-python	1523	verificado	wreq	12	12	44	1.00
cambia_decision	tinyfish-io/agentql	https://github.com/tinyfish-io/agentql	1511	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	oxylabs/how-to-scrape-google-finance	https://github.com/oxylabs/how-to-scrape-google-finance	1399	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	scrapfly/scrapfly-scrapers	https://github.com/scrapfly/scrapfly-scrapers	1132	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	anil-matcha/awesome-agent-apis	https://github.com/Anil-matcha/awesome-agent-apis	1071	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	runesleo/x-reader	https://github.com/runesleo/x-reader	989	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	juk1-gh/gpt-promo-scanner	https://github.com/JUk1-GH/gpt-promo-scanner	948	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	vprusso/youtube_tutorials	https://github.com/vprusso/youtube_tutorials	928	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	je-suis-tm/web-scraping	https://github.com/je-suis-tm/web-scraping	919	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	oss-invisible/playwright_mcp	https://github.com/oss-invisible/playwright_mcp	870	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	ttlns/selenium-driverless	https://github.com/ttlns/Selenium-Driverless	860	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	tiliondev/fortress	https://github.com/tiliondev/fortress	808	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	z0m31en7/uscrapper	https://github.com/z0m31en7/Uscrapper	801	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	serpapi/google-search-results-python	https://github.com/serpapi/google-search-results-python	763	verificado	google-search-results	41	0	1349	0.00
cambia_decision	scrapegraphai/scrapecraft	https://github.com/ScrapeGraphAI/scrapecraft	731	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	alecxe/scrapy-fake-useragent	https://github.com/alecxe/scrapy-fake-useragent	685	verificado	scrapy-fake-useragent	12	0	2286	0.00
cambia_decision	everyinfra/everyinfra-agent-plugins	https://github.com/everyinfra/everyinfra-agent-plugins	607	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	shaikhsajid1111/social-media-profile-scrapers	https://github.com/shaikhsajid1111/social-media-profile-scrapers	589	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	jpjacobpadilla/stealth-requests	https://github.com/jpjacobpadilla/Stealth-Requests	571	verificado	stealth-requests	15	2	229	0.17
cambia_decision	sansan0/bilibili-comment-analyzer	https://github.com/sansan0/bilibili-comment-analyzer	536	sin_paquete_pypi	\N	\N	\N	\N	\N
cambia_decision	alexmathew/scrapple	https://github.com/AlexMathew/scrapple	507	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	sangaline/wayback-machine-scraper	https://github.com/sangaline/wayback-machine-scraper	487	verificado	wayback-machine-scraper	6	0	2102	0.00
cambia_decision	flairnlp/fundus	https://github.com/flairNLP/fundus	481	verificado	fundus	21	5	107	0.42
cambia_decision	scrapehero-code/amazon-scraper	https://github.com/scrapehero-code/amazon-scraper	447	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	roniemartinez/dude	https://github.com/roniemartinez/dude	427	paquete_no_verificable	\N	\N	\N	\N	\N
cambia_decision	king04aman/all-in-one-python-projects	https://github.com/king04aman/All-In-One-Python-Projects	421	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	browser-use/browser-use	https://github.com/browser-use/browser-use	121446	verificado	browser-use	151	53	2	4.41
conserva_decision	d4vinci/scrapling	https://github.com/D4Vinci/Scrapling	104207	verificado	scrapling	55	23	14	1.92
conserva_decision	unclecode/crawl4ai	https://github.com/unclecode/crawl4ai	87536	verificado	crawl4ai	73	13	35	1.08
conserva_decision	scrapy/scrapy	https://github.com/scrapy/scrapy	65475	verificado	scrapy	116	11	12	0.92
conserva_decision	dgtlmoon/changedetection.io	https://github.com/dgtlmoon/changedetection.io	35895	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	cloakhq/cloakbrowser	https://github.com/CloakHQ/CloakBrowser	32976	verificado	cloakbrowser	84	84	8	7.00
conserva_decision	scrapegraphai/scrapegraph-ai	https://github.com/ScrapeGraphAI/Scrapegraph-ai	32850	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	evil0ctal/douyin_tiktok_download_api	https://github.com/Evil0ctal/Douyin_TikTok_Download_API	21484	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	modsetter/surfsense	https://github.com/MODSetter/SurfSense	16891	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	yusufkaraaslan/skill_seekers	https://github.com/yusufkaraaslan/Skill_Seekers	15342	verificado	skill-seekers	30	28	49	2.33
conserva_decision	seleniumbase/seleniumbase	https://github.com/seleniumbase/SeleniumBase	13267	verificado	seleniumbase	1228	116	2	9.66
conserva_decision	apify/crawlee-python	https://github.com/apify/crawlee-python	9680	verificado	crawlee	214	161	1	13.41
conserva_decision	mherrmann/helium	https://github.com/mherrmann/helium	8335	verificado	helium	35	6	27	0.50
conserva_decision	alirezamika/autoscraper	https://github.com/alirezamika/autoscraper	8098	verificado	autoscraper	16	0	1585	0.00
conserva_decision	adbar/trafilatura	https://github.com/adbar/trafilatura	7148	verificado	trafilatura	54	4	43	0.33
conserva_decision	lexiforest/curl_cffi	https://github.com/lexiforest/curl_cffi	6894	verificado	curl-cffi	102	26	23	2.17
conserva_decision	browser-act/skills	https://github.com/browser-act/skills	6374	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	snooppr/snoop	https://github.com/snooppr/snoop	4070	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	3441293738/creatorhub	https://github.com/3441293738/creatorhub	3667	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	oxylabs/amazon-scraper	https://github.com/oxylabs/amazon-scraper	3426	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	vibheksoni/stealth-browser-mcp	https://github.com/vibheksoni/stealth-browser-mcp	3379	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	oxylabs/how-to-scrape-amazon-product-data	https://github.com/oxylabs/how-to-scrape-amazon-product-data	3260	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	vladkens/twscrape	https://github.com/vladkens/twscrape	2976	verificado	twscrape	32	8	12	0.67
conserva_decision	oxylabs/how-to-scrape-google-trends	https://github.com/oxylabs/how-to-scrape-google-trends	2915	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	oss-invisible/playwright	https://github.com/oss-invisible/playwright	2599	paquete_no_verificable	\N	\N	\N	\N	\N
conserva_decision	mahanaicoach/google-maps-scraper-kit	https://github.com/Mahanaicoach/google-maps-scraper-kit	2531	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	lorien/grab	https://github.com/lorien/grab	2462	verificado	grab	124	0	426	0.00
conserva_decision	oxylabs/how-to-scrape-google-scholar	https://github.com/oxylabs/how-to-scrape-google-scholar	2102	sin_paquete_pypi	\N	\N	\N	\N	\N
conserva_decision	oxylabs/how-to-scrape-amazon-prices	https://github.com/oxylabs/how-to-scrape-amazon-prices	2093	sin_paquete_pypi	\N	\N	\N	\N	\N
\.


--
-- TOC entry 4868 (class 2606 OID 16715)
-- Name: metricas_etl metricas_etl_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.metricas_etl
    ADD CONSTRAINT metricas_etl_pkey PRIMARY KEY (escenario);


--
-- TOC entry 4864 (class 2606 OID 16698)
-- Name: parametros_escenario parametros_escenario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.parametros_escenario
    ADD CONSTRAINT parametros_escenario_pkey PRIMARY KEY (escenario);


--
-- TOC entry 4866 (class 2606 OID 16707)
-- Name: resultado_integrado resultado_integrado_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.resultado_integrado
    ADD CONSTRAINT resultado_integrado_pkey PRIMARY KEY (escenario, clave_github);


-- Completed on 2026-11-29 11:02:29

--
-- PostgreSQL database dump complete
--


