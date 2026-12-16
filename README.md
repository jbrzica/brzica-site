# Roman Brzica Weddings

Web stranica obiteljskog studija za fotografiju i video vjenčanja: [brzicaweddings.com](https://brzicaweddings.com).

Stranica je napravljena za parove iz inozemstva koji traže fotografa za vjenčanje u Hrvatskoj i Italiji. Ima galeriju, stranicu o nama i obrazac za upit, na engleskom i hrvatskom.

## Stranice

| Engleski | Hrvatski | Sadržaj |
|---|---|---|
| `/` | `/hr/` | Galerija |
| `/about/` | `/hr/o-nama/` | O nama |
| `/contact/` | `/hr/kontakt/` | Obrazac za upit |
| `/privacy/` | `/hr/privatnost/` | Pravila privatnosti |

Svaka izmjena teksta radi se u obje jezične verzije.

## Tehnologije

- čisti HTML, CSS i JavaScript, bez frameworka i bez build koraka
- fontovi i slike posluženi s iste domene (WebP, lazy loading)
- obrazac za upit šalje se preko Web3Forms
- Netlify: objava sa svakim pushom na `main`, preusmjeravanja i sigurnosna zaglavlja (CSP, X-Frame-Options, Referrer-Policy) u `netlify.toml`
- SEO: `sitemap.xml`, `robots.txt`, `hreflang` između jezika, Open Graph oznake i strukturirani podaci (JSON-LD)

## Struktura

```
index.html, about/, contact/, privacy/   engleska verzija
hr/                                      hrvatska verzija
css/style.css                            stilovi
js/main.js                               galerija, izbornik i slanje obrasca
images/, fonts/                          slike i fontovi
tools/                                   pomoćne Python skripte
netlify.toml                             postavke objave i zaglavlja
```

## Pomoćne skripte

```bash
python3 tools/process_images.py     # originalne fotke (JPG/PNG) u WebP za stranicu
python3 tools/check_placeholders.py # ispiše što još nije upisano prije objave
python3 tools/set_domain.py         # upiše domenu u sve datoteke
```

## Lokalno pokretanje

Nije potrebna instalacija. Dovoljan je bilo koji statični server:

```bash
python3 -m http.server 8000
```

Stranica je tada na `http://localhost:8000`.
