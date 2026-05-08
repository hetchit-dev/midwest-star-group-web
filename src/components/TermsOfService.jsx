import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background p-6 md:p-12">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-primary-700 hover:text-primary-500 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Back</span>
        </Link>

        <h1 className="text-3xl font-bold text-primary-700 mb-2">Terms of Service</h1>
        <p className="text-sm text-muted-dark mb-8">Last updated: May 7, 2026</p>

        <div className="space-y-6 text-sm text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the Midwest Star Group web application, you agree to be bound
              by these Terms of Service. If you do not agree to these terms, please do not use the
              application.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">2. Use of the Application</h2>
            <p>
              This application is provided for authorized employees and administrators of Midwest
              Star Group. You agree to:
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Provide accurate and complete information during registration</li>
              <li>Maintain the security and confidentiality of your login credentials</li>
              <li>Use the application only for its intended business purposes</li>
              <li>Not attempt to gain unauthorized access to any part of the application</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">3. User Accounts</h2>
            <p>
              Account creation requires admin approval. We reserve the right to suspend or
              terminate accounts that violate these terms or are used for unauthorized purposes.
              You are responsible for all activity that occurs under your account.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">4. Intellectual Property</h2>
            <p>
              All content, features, and functionality of this application are owned by Midwest
              Star Group and are protected by applicable intellectual property laws. You may not
              reproduce, distribute, or create derivative works without prior written consent.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">5. Limitation of Liability</h2>
            <p>
              Midwest Star Group shall not be liable for any indirect, incidental, special, or
              consequential damages arising from the use or inability to use the application.
              The application is provided "as is" without warranties of any kind.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">6. Modifications</h2>
            <p>
              We reserve the right to modify these Terms of Service at any time. Changes will be
              effective immediately upon posting. Continued use of the application after changes
              constitutes acceptance of the updated terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">7. Contact Us</h2>
            <p>
              If you have any questions about these Terms of Service, please contact us at{' '}
              <a href="mailto:admin@midweststargroup.com" className="text-primary-500 underline">
                admin@midweststargroup.com
              </a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
