import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { SITE, siteTitle } from '@/lib/siteConfig';

const RulesPage = () => {
  return (
    <>
      <Helmet>
        <title>{siteTitle('Regulamin')}</title>
        <meta name="description" content={`Regulamin społeczności ${SITE.fullName}. Poznaj zasady i wymagania dla członków.`} />
      </Helmet>

      <div className="min-h-screen bg-black text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl sm:text-5xl font-bold mb-8">
              Regulamin <span className="text-amber-500">Grupy</span>
            </h1>
            
            <div className="prose prose-invert prose-lg max-w-none text-gray-300 space-y-8">
              <section>
                <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">Zasady Ogólne</h2>
                <ul className="list-disc list-inside space-y-2 mt-4">
                  <li>Członkowie {SITE.fullName} zobowiązani są do wzajemnego szacunku i kultury.</li>
                  <li>Zakazane jest publikowanie treści niezgodnych z prawem, nienawistnych, dyskryminujących lub obraźliwych.</li>
                  <li>Każdy członek powinien dbać o pozytywny wizerunek grupy.</li>
                  <li>Zachęcamy do aktywnego udziału w życiu grupy, wspierania innych streamerów i udziału we wspólnych akcjach.</li>
                  <li>Naruszenie regulaminu Twitch (ToS) jest równoznaczne z naruszeniem regulaminu grupy.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">Wymagania dla Streamerów</h2>
                <ul className="list-disc list-inside space-y-2 mt-4">
                  <li>Status Partnera lub Towarzysza Twitch jest mile widziany, ale nie jest warunkiem koniecznym.</li>
                  <li>Regularne streamowanie (minimum 2-3 razy w tygodniu).</li>
                  <li>Wysoka jakość transmisji (stabilny obraz i dźwięk, estetyczne overlaye).</li>
                  <li>Aktywność i interakcja z czatem.</li>
                  <li>Posiadanie kamery internetowej jest wymagane.</li>
                  <li>Kanał musi być zgodny z regulaminem Twitch.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">Proces Aplikacji i Weryfikacji</h2>
                <ul className="list-disc list-inside space-y-2 mt-4">
                  <li>Aby dołączyć, zaloguj się przez Twitch na naszej stronie głównej.</li>
                  <li>Twoja prośba o dołączenie trafi do weryfikacji przez administratora.</li>
                  <li>Administrator oceni Twój kanał pod kątem zgodności z wymaganiami grupy.</li>
                  <li>Decyzja o przyjęciu lub odrzuceniu prośby jest ostateczna.</li>
                  <li>Administrator zastrzega sobie prawo do odrzucenia kandydatury bez podania przyczyny.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">Usunięcie z Grupy</h2>
                 <ul className="list-disc list-inside space-y-2 mt-4">
                  <li>Administrator ma prawo usunąć członka z grupy w przypadku rażącego lub wielokrotnego łamania regulaminu.</li>
                  <li>Dłuższa nieaktywność (brak transmisji przez ponad miesiąc bez wcześniejszego powiadomienia) może skutkować usunięciem z grupy.</li>
                  <li>Każdy członek ma prawo opuścić grupę w dowolnym momencie.</li>
                </ul>
              </section>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default RulesPage;