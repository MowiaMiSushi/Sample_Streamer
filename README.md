# WaCraft-Sample — Streamer Community

Przykładowa strona społeczności streamerów: nowoczesny front, katalog członków, live streamy z Twitcha, logowanie członków i panel administracyjny w jednej aplikacji.

Projekt powstał jako demo / sample marki WaCraft: pokazuje, jak może wyglądać witryna grupy streamerskiej — od pierwszego wrażenia na stronie głównej po moderację nowych członków i zarządzanie treścią z poziomu admina.

## O projekcie

WaCraft-Sample to responsywna aplikacja webowa dla społeczności twórców na Twitchu. Łączy prezentację grupy z praktycznym zapleczem: administrator zatwierdza nowe konta, nadaje role i śledzi aktywność członków, a zalogowany streamer edytuje swój profil bez grzebania w kodzie.

Strona publiczna jest po polsku, w ciemnej kolorystyce bursztynowo-złotej, z animacjami i układem nastawionym na mobile. Strefa członkowska i panel admin to osobne ścieżki logowania.

## Strona publiczna

**Strona główna** — hero z marką, sekcje o społeczności, embed aktywnych transmisji członków (Twitch Player)

**Członkowie** — katalog zatwierdzonych streamerów ze statusem LIVE/OFFLINE, miniaturą streamu i linkami społecznościowymi

**Nasze serwery** — lista serwerów gier powiązanych ze społecznością

**Regulamin i polityka prywatności** — treści prawne w ramach SPA

**SEO** — meta tagi przez react-helmet

## Strefa członkowska

**Logowanie przez Twitch** — OAuth dla osób chcących dołączyć do grupy

**Profil** — edycja opisu „O mnie” oraz linków Discord, Instagram, TikTok, YouTube

**Status konta** — nowe logowania trafiają do kolejki oczekujących; po zatwierdzeniu profil pojawia się na liście członków

## Panel administracyjny

**Moderacja** — zatwierdzanie, odrzucanie i podgląd użytkowników oczekujących

**Role** — nadawanie i odbieranie uprawnień administratora

**Statystyki streamów** — podgląd godzin nadawania członków (ostatnie 30 dni, na podstawie VOD)

**Impersonacja (demo)** — logowanie na konto wybranego członka w celu testów widoku użytkownika

Logowanie demo: `/login?tab=admin`

## Technologie

React · Vite · Tailwind CSS · shadcn/ui · Framer Motion · React Router · Supabase · Twitch OAuth

## Cel repozytorium

Repozytorium służy jako wizytówka projektu i baza kodu strony sample. Konfiguracja bazy danych, Edge Functions i klucze API pozostają po stronie właściciela, nie są częścią publicznego opisu projektu.

© WaCraft-Sample · projekt demonstracyjny
