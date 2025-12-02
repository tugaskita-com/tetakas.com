'use client';

import React from 'react';
import { Zap, Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { Container } from './ui/Container';

export const Footer: React.FC = () => {
  const footerLinks = {
    produk: [
      { label: 'Fitur', href: '#fitur' },
      { label: 'Harga', href: '#harga' },
      { label: 'Updates', href: '#' },
      { label: 'Roadmap', href: '#' },
    ],
    perusahaan: [
      { label: 'Tentang Kami', href: '#tentang' },
      { label: 'Kontak', href: '#kontak' },
      { label: 'Blog', href: '#' },
      { label: 'Karir', href: '#' },
    ],
    support: [
      { label: 'Dokumentasi', href: '#' },
      { label: 'Tutorial', href: '#' },
      { label: 'FAQ', href: '#tentang' },
      { label: 'WhatsApp Support', href: 'https://wa.me/6281234567890' },
    ],
  };

  return (
    <footer id="kontak" className="bg-gray-50 text-gray-600 border-t border-gray-200">
      <Container className="py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand column */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-md">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-orange-600 bg-clip-text text-transparent">TetaKas</span>
            </div>
            <p className="text-gray-500 mb-6 leading-relaxed">
              Satu Platform untuk Semua Kebutuhan Warung Anda
            </p>

            {/* Contact info */}
            <div className="space-y-3 mb-6">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-500">
                  Mojokerto, Jawa Timur, Indonesia
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-primary-500 flex-shrink-0" />
                <a href="mailto:hello@tetakas.com" className="text-sm text-gray-500 hover:text-primary-600 transition-colors">
                  hello@tetakas.com
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-primary-500 flex-shrink-0" />
                <a href="tel:+6281234567890" className="text-sm text-gray-500 hover:text-primary-600 transition-colors">
                  +62 812-3456-7890
                </a>
              </div>
            </div>

            {/* Social media */}
            <div className="flex space-x-4">
              {[
                { icon: Instagram, href: '#' },
                { icon: Facebook, href: '#' },
                { icon: Twitter, href: '#' },
              ].map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  className="w-10 h-10 bg-white border border-gray-200 rounded-lg flex items-center justify-center text-gray-500 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm"
                  aria-label="Social media link"
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Produk column */}
          <div>
            <h3 className="text-gray-900 font-bold mb-4">Produk</h3>
            <ul className="space-y-3">
              {footerLinks.produk.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-500 hover:text-primary-600 transition-colors text-sm"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Perusahaan column */}
          <div>
            <h3 className="text-gray-900 font-bold mb-4">Perusahaan</h3>
            <ul className="space-y-3">
              {footerLinks.perusahaan.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-500 hover:text-primary-600 transition-colors text-sm"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support column */}
          <div>
            <h3 className="text-gray-900 font-bold mb-4">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-500 hover:text-primary-600 transition-colors text-sm"
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-sm text-gray-500">
              © 2025 TetaKas. All rights reserved.
            </p>
            <p className="text-sm text-gray-500">
              Dibuat dengan <span className="text-red-500">❤️</span> di Mojokerto, Indonesia
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-gray-500 hover:text-primary-600 transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-500 hover:text-primary-600 transition-colors">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
};
