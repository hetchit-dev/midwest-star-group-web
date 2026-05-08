import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';

const PrivacyPolicy = () => {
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

        <h1 className="text-3xl font-bold text-primary-700 mb-2">Privacy Policy</h1>
        <p className="text-sm text-muted-dark mb-8">Last updated: May 7, 2026</p>

        <div className="space-y-6 text-sm text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">1. Introduction</h2>
            <p>
              Midwest Star Group ("we", "our", or "us") is committed to protecting your privacy.
              This Privacy Policy explains how we collect, use, disclose, and safeguard your
              information when you use our web application.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">2. Information We Collect</h2>
            <p>We may collect the following types of information:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Personal information (name, email address) provided during registration</li>
              <li>Authentication data managed through Firebase Authentication</li>
              <li>Usage data such as pages visited, features used, and scheduling activity</li>
              <li>Device information including browser type, operating system, and device identifiers</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">3. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>To provide and maintain our application</li>
              <li>To manage user accounts and authentication</li>
              <li>To manage employee schedules and training records</li>
              <li>To send notifications related to your account or schedule</li>
              <li>To improve our services and user experience</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">4. Data Storage & Security</h2>
            <p>
              Your data is stored securely using Google Firebase services. We implement appropriate
              technical and organizational measures to protect your personal information against
              unauthorized access, alteration, disclosure, or destruction.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">5. Third-Party Services</h2>
            <p>
              We use third-party services such as Firebase (Google) for authentication and data
              storage. These services have their own privacy policies governing the use of your
              information.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>Access the personal data we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your account and associated data</li>
              <li>Withdraw consent for data processing at any time</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-primary-700 mb-2">7. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us at{' '}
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

export default PrivacyPolicy;
