import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { SITE, siteTitle } from '@/lib/siteConfig';

const PrivacyPolicyPage = () => {
  return (
    <>
      <Helmet>
        <title>{siteTitle('Polityka Prywatności')}</title>
        <meta name="description" content={`Polityka prywatności serwisu ${SITE.fullName}. Dowiedz się, jakie dane zbieramy i jak je chronimy.`} />
      </Helmet>

      <div className="min-h-screen bg-black text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl sm:text-5xl font-bold mb-8">
              Polityka <span className="text-amber-500">Prywatności</span>
            </h1>
            
            <div className="prose prose-invert prose-lg max-w-none text-gray-300 space-y-6">
              <p>Data wejścia w życie: 27 listopada 2025</p>

              <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">1. Wprowadzenie</h2>
              <p>
                Niniejsza Polityka Prywatności opisuje, w jaki sposób {SITE.fullName} (zwana dalej „my”, „nas”, „nasz”) gromadzi, wykorzystuje i udostępnia informacje o Tobie podczas korzystania z naszej strony internetowej (zwanej dalej „Serwisem”).
              </p>

              <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">2. Jakie dane zbieramy?</h2>
              <p>
                Kiedy rejestrujesz się w naszym Serwisie za pośrednictwem Twitch, uzyskujemy dostęp do następujących informacji z Twojego konta Twitch:
              </p>
              <ul className="list-disc list-inside space-y-2">
                <li>Publiczny identyfikator Twitch ID</li>
                <li>Nazwa użytkownika Twitch</li>
                <li>Wyświetlana nazwa Twitch</li>
                <li>Adres e-mail powiązany z kontem Twitch</li>
                <li>Publicznie dostępny obraz profilowy</li>
              </ul>
              <p>
                Przechowujemy te dane w naszej bazie danych, aby zarządzać Twoim kontem w Serwisie.
              </p>

              <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">3. Jak wykorzystujemy Twoje dane?</h2>
              <p>Twoje dane wykorzystujemy w następujących celach:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Do uwierzytelniania i zarządzania Twoim kontem w naszym Serwisie.</li>
                <li>Do wyświetlania Twojego profilu na stronie "Członkowie", jeśli Twoja prośba o dołączenie zostanie zatwierdzona.</li>
                <li>Do komunikacji z Tobą w sprawach związanych z Twoim kontem i statusem w grupie.</li>
                <li>Do weryfikacji statusu Twoich transmisji na żywo w celu wyświetlania go na stronie "Członkowie".</li>
              </ul>

              <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">4. Udostępnianie danych</h2>
              <p>
                Nie sprzedajemy, nie handlujemy ani w żaden inny sposób nie przekazujemy Twoich danych osobowych stronom trzecim bez Twojej zgody, z wyjątkiem sytuacji, gdy jest to wymagane przez prawo. Twoje publiczne dane z Twitcha (nazwa, awatar) są widoczne dla innych użytkowników Serwisu na stronie "Członkowie".
              </p>

              <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">5. Bezpieczeństwo danych</h2>
              <p>
                Stosujemy odpowiednie środki techniczne i organizacyjne, aby chronić Twoje dane osobowe przed nieautoryzowanym dostępem, utratą lub zniszczeniem. Nasza baza danych jest hostowana przez Supabase, które zapewnia wysoki poziom bezpieczeństwa.
              </p>
              
              <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">6. Twoje prawa</h2>
              <p>
                Masz prawo do dostępu, sprostowania lub usunięcia swoich danych osobowych. Jeśli chcesz usunąć swoje konto i wszystkie powiązane z nim dane, skontaktuj się z administratorem grupy.
              </p>

              <h2 className="text-2xl font-bold text-white border-b border-amber-900/30 pb-2">7. Zmiany w polityce prywatności</h2>
              <p>
                Możemy okresowo aktualizować niniejszą Politykę Prywatności. O wszelkich zmianach poinformujemy Cię, publikując nową wersję na tej stronie.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default PrivacyPolicyPage;