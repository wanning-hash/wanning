import {
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  FileText,
  Globe,
  Menu,
  MessageCircle,
  RefreshCw,
  Star,
  Users,
  X,
  Zap,
  Phone,
  Smartphone,
  Building2,
  Check,
  PlusCircle,
  Database,
  ArrowRight,
  Link,
  Info,
  Shield,
  MessageSquare,
  Bot,
  Sliders,
  Sparkles,
  Search,
  CheckCircle,
  Clock,
  HelpCircle
} from 'lucide-react';
import React, { useState, useEffect } from 'react';

// Interfaces for our interactive widgets
interface Property {
  id: string;
  name: string;
  location: string;
  units: number; // always "Unterkünfte"
  pricePerNight: number;
}

interface Inquiry {
  id: string;
  source: 'whatsapp' | 'monteurzimmer_de' | 'deutschland_monteurzimmer' | 'mein_monteurzimmer' | 'telefon' | 'airbnb' | 'booking' | 'andere';
  senderName: string;
  company: string;
  numberOfWorkers: number;
  durationNights: number;
  messageText: string;
  parsedInquiryStatus: 'Entwurf' | 'Angebot gesendet' | 'Manuell bearbeiten';
  autoDraftOffer: string;
}

interface ICalLink {
  id: string;
  portalName: string;
  url: string;
  lastSynced: string;
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [interactiveTab, setInteractiveTab] = useState<'eingang' | 'objekte' | 'ical'>('eingang');
  const [commMode, setCommMode] = useState<'whatsapp' | 'telefon'>('whatsapp');

  // --- Real-Time State 1: Active properties initialized ---
  const [properties, setProperties] = useState<Property[]>([
    { id: '1', name: 'Monteur-Unterkunft Central', location: 'Dortmund', units: 3, pricePerNight: 22 },
    { id: '2', name: 'Apartment Parkside Handwerker', location: 'Frankfurt', units: 2, pricePerNight: 28 },
    { id: '3', name: 'Gästehaus Nord-West', location: 'Wolfsburg', units: 4, pricePerNight: 25 },
  ]);

  // Form states for creating a new property
  const [propName, setPropName] = useState('');
  const [propLocation, setPropLocation] = useState('');
  const [propUnits, setPropUnits] = useState(2);
  const [propPrice, setPropPrice] = useState(25);
  const [propNotification, setPropNotification] = useState('');

  // --- Real-Time State 2: Simulated inquiry pipeline state ---
  const [selectedSource, setSelectedSource] = useState<'whatsapp' | 'monteurzimmer_de' | 'deutschland_monteurzimmer' | 'mein_monteurzimmer' | 'telefon' | 'airbnb' | 'booking' | 'andere'>('whatsapp');
  const [pipelineStep, setPipelineStep] = useState<'idle' | 'incoming' | 'parsing' | 'created_inquiry'>('idle');
  
  // Custom inquiries list
  const [inquiries, setInquiries] = useState<Inquiry[]>([
    {
      id: 'inq-initial-1',
      source: 'monteurzimmer_de',
      senderName: 'Michael Schulz',
      company: 'Schulz Hochbau GmbH',
      numberOfWorkers: 6,
      durationNights: 12,
      messageText: 'Anfrage von Monteurzimmer.de: Suchen eine Unterkunft für 6 Mitarbeiter vom 10.06. bis 22.06. Bitte um unverbindliches Angebot.',
      parsedInquiryStatus: 'Entwurf',
      autoDraftOffer: 'Angebot für Schulz Hochbau GmbH: 6 Mitarbeiter, 12 Nächte im Gästehaus Nord-West. Gesamt: 1.800,00 € zzgl. MwSt.'
    },
    {
      id: 'inq-initial-2',
      source: 'whatsapp',
      senderName: 'Andrzej Kot',
      company: 'KOT Ausbau',
      numberOfWorkers: 3,
      durationNights: 7,
      messageText: 'Potrzebujemy mieszkania dla 3 osób w Dortmund od poniedziałku na tydzień.',
      parsedInquiryStatus: 'Angebot gesendet',
      autoDraftOffer: 'Preiskalkulation: 3 Mitarbeiter, 7 Nächte in Dortmund. Gesamt: 462,00 € inkl. 7% MwSt.'
    }
  ]);

  // --- Real-Time State 3: iCal connections list ---
  const [icalConnections, setIcalConnections] = useState<ICalLink[]>([
    { id: 'ic-1', portalName: 'Airbnb', url: 'https://www.airbnb.de/calendar/ical/7718239.ics', lastSynced: 'Vor 4 Minuten' },
    { id: 'ic-2', portalName: 'Booking.com', url: 'https://ical.booking.com/v1/feeds/room-102.ics', lastSynced: 'Vor 12 Minuten' },
  ]);
  const [customPortal, setCustomPortal] = useState('Mein-Monteurzimmer.de');
  const [customIcalUrl, setCustomIcalUrl] = useState('https://www.mein-monteurzimmer.de/export/ical/91024a.ics');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'done'>('idle');
  const [icalNotification, setIcalNotification] = useState('');

  // Reinigungssteuerung State
  const [cleaningTab, setCleaningTab] = useState<'all' | 'zwischen' | 'end'>('all');
  const [cleaningNotify, setCleaningNotify] = useState('');
  const [cleaningItems, setCleaningItems] = useState([
    { id: 'cl-1', unit: 'Wohnung 102 (Frankfurt)', type: 'Endreinigung', staff: 'Maria Reis', status: 'Geplant', time: 'Morgen, 10:00 Uhr', customNote: 'Bettenwechsel fällig' },
    { id: 'cl-2', unit: 'Apartment Central (Dortmund)', type: 'Zwischenreinigung', staff: 'Alex K.', status: 'Erledigt', time: 'Heute, 12:30 Uhr', customNote: 'Handtücher auffüllen' },
    { id: 'cl-3', unit: 'Gästehaus Nord-West 4 (Wolfsburg)', type: 'Endreinigung', staff: 'Maria Reis', status: 'Geplant', time: 'Freitag, 11:00 Uhr', customNote: 'Bettenwechsel fällig' },
    { id: 'cl-4', unit: 'Wohnung 103 (Frankfurt)', type: 'Zwischenreinigung', staff: 'Svetlana H.', status: 'Geplant', time: 'Mittwoch, 15:00 Uhr', customNote: 'Mülleimer leeren' },
  ]);

  // Auto scroll effect lock helper (standard UI anchors)
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  // Human-in-the-loop interactive control simulation state
  const [approvedInvoices, setApprovedInvoices] = useState<Record<string, 'approved' | 'rejected' | 'pending'>>({
    'inv-1': 'pending',
    'inv-2': 'pending',
    'inv-3': 'pending',
  });

  // Handle addition of accommodation ("Unterkunft anlegen")
  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propName || !propLocation) return;

    const newProperty: Property = {
      id: Date.now().toString(),
      name: propName,
      location: propLocation,
      units: Number(propUnits),
      pricePerNight: Number(propPrice)
    };

    setProperties([newProperty, ...properties]);
    setPropName('');
    setPropLocation('');
    setPropUnits(2);
    setPropPrice(25);
    setPropNotification(`✓ "${newProperty.name}" wurde erfolgreich in kwateraOS angelegt!`);
    setTimeout(() => setPropNotification(''), 4000);
  };

  // Launch simulated inquiry extraction flow
  const runExtractionSimulation = (source: 'whatsapp' | 'monteurzimmer_de' | 'deutschland_monteurzimmer' | 'mein_monteurzimmer' | 'telefon' | 'airbnb' | 'booking' | 'andere') => {
    setSelectedSource(source);
    setPipelineStep('incoming');

    setTimeout(() => {
      setPipelineStep('parsing');
      
      setTimeout(() => {
        setPipelineStep('created_inquiry');
        
        let newInquiry: Inquiry;
        if (source === 'whatsapp') {
          newInquiry = {
            id: Date.now().toString(),
            source: 'whatsapp',
            senderName: '+49 171 4409218',
            company: 'Brandt Putz & Sanierung',
            numberOfWorkers: 4,
            durationNights: 10,
            messageText: 'Hallo! Wir brauchen dringend ab übermorgen eine Wohnung für 4 Leute in Frankfurt. Habt ihr noch was frei? Dauer: 10 Nächte.',
            parsedInquiryStatus: 'Entwurf',
            autoDraftOffer: 'Angebot für Brandt Putz & Sanierung: 4 Personen, 10 Nächte in Frankfurt. Gesamtbetrag: 1.120,00 € zzgl. Ust.'
          };
        } else if (source === 'monteurzimmer_de') {
          newInquiry = {
            id: Date.now().toString(),
            source: 'monteurzimmer_de',
            senderName: 'E-Mail Parser (Monteurzimmer.de)',
            company: 'Vogel Trockenbau',
            numberOfWorkers: 5,
            durationNights: 14,
            messageText: '[E-Mail System-Eingang]: Neuer Buchungswunsch über das Portal Monteurzimmer.de für 5 Handwerker, Aufenthaltsdauer 14 Tage in Dortmund.',
            parsedInquiryStatus: 'Entwurf',
            autoDraftOffer: 'Entwurf: 5 Monteure, 14 Nächte in Dortmund. Gesamt: 1.540,00 € zzgl. MwSt. Bereit zur Übermittlung.'
          };
        } else if (source === 'deutschland_monteurzimmer') {
          newInquiry = {
            id: Date.now().toString(),
            source: 'deutschland_monteurzimmer',
            senderName: 'E-Mail Parser (Dld-Monteurzimmer)',
            company: 'Zimmerei Franke',
            numberOfWorkers: 2,
            durationNights: 30,
            messageText: '[E-Mail System-Eingang]: Portalanfrage für 2 Personen, Anreisetag Juni 1 für volle 30 Nächte in Wolfsburg.',
            parsedInquiryStatus: 'Entwurf',
            autoDraftOffer: 'Automatisch kalkuliert: 2 Monteure, 30 Nächte in Wolfsburg. Monatsrabatt aktiv. Gesamtpreis: 1.500,00 €.'
          };
        } else if (source === 'mein_monteurzimmer') {
          newInquiry = {
            id: Date.now().toString(),
            source: 'mein_monteurzimmer',
            senderName: 'E-Mail Parser (Mein-Monteurzimmer.de)',
            company: 'Malerbetrieb Krause',
            numberOfWorkers: 3,
            durationNights: 8,
            messageText: '[Mein-Monteurzimmer.de]: Neue Anfrage für 3 Personen, Dauer 8 Nächte in Frankfurt. Gewünschte Bettenanzahl: 3 Einzelbetten.',
            parsedInquiryStatus: 'Entwurf',
            autoDraftOffer: 'Entwurf: 3 Personen, 8 Nächte in Frankfurt. Gesamtbetrag: 672,00 € zzgl. Ust.'
          };
        } else if (source === 'telefon') {
          newInquiry = {
            id: Date.now().toString(),
            source: 'telefon',
            senderName: 'Anruf Transkript (Hintergrund)',
            company: 'Dachdecker Team West',
            numberOfWorkers: 8,
            durationNights: 5,
            messageText: '[Kundenanruf automatisch transkribiert]: "Hi ich bin Herbert von Dachdecker Team West, habt ihr eine große Wohnung für 8 Leute ab Montag für 5 Tage bei Wolfsburg?"',
            parsedInquiryStatus: 'Entwurf',
            autoDraftOffer: 'Erstellter Entwurf: 8 Personen, 5 Nächte in Wolfsburg. Gesamtpreis: 1.000,00 € zzgl. Ust.'
          };
        } else if (source === 'airbnb') {
          newInquiry = {
            id: Date.now().toString(),
            source: 'airbnb',
            senderName: 'Airbnb System-Parser',
            company: 'Sonderbuchung (Airbnb)',
            numberOfWorkers: 2,
            durationNights: 6,
            messageText: '[Airbnb Buchungsanfrage]: "Hi, we are 2 colleagues working in Dortmund for 6 days. Is your place available?"',
            parsedInquiryStatus: 'Entwurf',
            autoDraftOffer: 'Airbnb-Import: 2 Personen, 6 Nächte in Dortmund. Gesamtpreis: 336,00 €.'
          };
        } else if (source === 'booking') {
          newInquiry = {
            id: Date.now().toString(),
            source: 'booking',
            senderName: 'Booking.com API Sync',
            company: 'Gastbuchung (Booking.com)',
            numberOfWorkers: 4,
            durationNights: 14,
            messageText: '[Booking.com Reservierungsanfrage]: Buchungswunsch für 4 Personen für 14 Nächte in Wolfsburg.',
            parsedInquiryStatus: 'Entwurf',
            autoDraftOffer: 'Booking.com-Sync: 4 Personen, 14 Nächte in Wolfsburg. Gesamt: 1.400,00 €.'
          };
        } else {
          newInquiry = {
            id: Date.now().toString(),
            source: 'andere',
            senderName: 'Inbound Portal (Direkt-Email)',
            company: 'Lukas Gerüstbau (direkte E-Mail)',
            numberOfWorkers: 6,
            durationNights: 21,
            messageText: 'E-Mail über Kontaktformular: Moin, wir bräuchten ab nächstem Monat eine Unterkunft für 6 Handwerker im Raum Wolfsburg für ca. 3 Wochen.',
            parsedInquiryStatus: 'Entwurf',
            autoDraftOffer: 'Entwurf: 6 Monteure, 21 Nächte in Wolfsburg. Gesamtpreis: 3.150,00 €.'
          };
        }

        setInquiries(prev => [newInquiry, ...prev]);
      }, 1500);
    }, 1500);
  };

  // Handle iCal feed add
  const handleAddIcalFeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPortal || !customIcalUrl) return;

    const newFeed: ICalLink = {
      id: Date.now().toString(),
      portalName: customPortal,
      url: customIcalUrl,
      lastSynced: 'Gerade eben angeschlossen'
    };

    setIcalConnections([...icalConnections, newFeed]);
    setCustomPortal('');
    setCustomIcalUrl('');
    setIcalNotification(`✓ Portal "${newFeed.portalName}" via iCal-Link erfolgreich angebunden!`);
    setTimeout(() => setIcalNotification(''), 4500);
  };

  // Sync iCal triggers
  const handleIcalSyncTrigger = () => {
    setSyncStatus('syncing');
    setTimeout(() => {
      setSyncStatus('done');
      // Update sync stamps of all feeds
      setIcalConnections(prev => prev.map(f => ({ ...f, lastSynced: 'Gerade eben synchronisiert' })));
      setTimeout(() => setSyncStatus('idle'), 3000);
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">
      
      {/* 1. Header & Navigation Component */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/80 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Left side Logo with green dot */}
            <div className="flex flex-col">
              <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-2 group">
                <span className="w-3 h-3 rounded-full bg-[#10B981] shadow-[0_0_10px_#10B981] animate-pulse"></span>
                <span className="font-display font-extrabold text-2xl tracking-tight text-slate-900 group-hover:text-[#10B981] transition-all">
                  kwateraOS
                </span>
              </a>
              <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5 ml-5">
                by kwatera24.com
              </span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8 text-sm font-semibold text-slate-600">
              <button onClick={() => scrollToSection('so-funktioniert')} className="hover:text-[#10B981] transition-colors cursor-pointer">Wie es funktioniert</button>
              <button onClick={() => scrollToSection('funktionen')} className="hover:text-[#10B981] transition-colors cursor-pointer">Funktionen</button>
              <button onClick={() => scrollToSection('preise')} className="hover:text-[#10B981] transition-colors cursor-pointer">Preise</button>
              <button onClick={() => scrollToSection('faq')} className="hover:text-[#10B981] transition-colors cursor-pointer">FAQ</button>
            </div>

            {/* CTA action buttons */}
            <div className="hidden lg:flex items-center space-x-3">
              <button onClick={() => alert('Willkommen zurück! Bitte geben Sie Ihre Anmeldedaten im Kundenportal ein.')} className="text-sm font-semibold text-slate-700 hover:text-[#10B981] transition-colors px-3 py-2 cursor-pointer">
                Log-in
              </button>
              <button onClick={() => scrollToSection('preise')} className="bg-[#10B981] hover:bg-[#059669] text-white text-sm font-bold py-3 px-6 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(16,185,129,0.3)] flex items-center gap-1 cursor-pointer">
                Kostenlos starten <ChevronRight size={16} />
              </button>
            </div>

            {/* Hamburger menu for mobile */}
            <div className="lg:hidden flex items-center">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
                className="text-slate-800 p-2 hover:bg-emerald-50 rounded-lg transition-colors focus:outline-none"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-gray-100 px-4 pt-2 pb-6 space-y-2 shadow-xl animate-in fade-in slide-in-from-top duration-300">
            <button onClick={() => scrollToSection('so-funktioniert')} className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#10B981]">Wie es funktioniert</button>
            <button onClick={() => scrollToSection('funktionen')} className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#10B981]">Funktionen</button>
            <button onClick={() => scrollToSection('preise')} className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#10B981]">Preise</button>
            <button onClick={() => scrollToSection('faq')} className="block w-full text-left px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#10B981]">FAQ</button>
            <div className="h-px bg-slate-100 my-4" />
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => alert('Willkommen zurück! Bitte geben Sie Ihre Anmeldedaten im Kundenportal ein.')} className="py-3 text-center text-sm font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer">
                Log-in
              </button>
              <button onClick={() => scrollToSection('preise')} className="py-3 text-center text-sm font-bold text-white bg-[#10B981] rounded-xl shadow-lg cursor-pointer">
                Kostenlos starten
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. Hero-Section with Light Grey Palette & Soft Lighting */}
      <section className="relative bg-slate-50 border-b border-slate-200/60 min-h-[90vh] flex items-center pt-32 pb-24 overflow-hidden">
        {/* Pattern Backgrounds */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000003_1px,transparent_1px),linear-gradient(to_bottom,#00000003_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        <div className="absolute right-0 top-1/4 -translate-y-1/2 w-full max-w-2xl h-full bg-[#10B981]/8 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Core Marketing Pitch */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#10B981]/10 border border-[#10B981]/20 mb-8">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
                <span className="text-xs font-bold tracking-wider text-[#0F9F70] uppercase">
                  SPEZIELL FÜR ANBIETER VON MONTEURUNTERKÜNFTEN
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-[3.2rem] leading-tight font-display font-extrabold text-slate-900 mb-6">
                Das <span className="text-[#10B981]">Betriebssystem</span> für Ihre Monteurunterkünfte-Vermietung
              </h1>
              
              <p className="text-lg md:text-xl text-slate-600 font-normal mb-10 leading-relaxed max-w-2xl">
                kwateraOS automatisiert Buchungen, Kommunikation, Rechnungen und Belegung – damit Sie mehr Unterkünfte vermieten und weniger verwalten.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button onClick={() => scrollToSection('preise')} className="w-full sm:w-auto bg-[#10B981] hover:bg-[#059669] text-white text-base font-bold py-4 px-8 rounded-xl transition-all shadow-lg hover:shadow-xl hover:scale-102 flex items-center justify-center gap-2 cursor-pointer animate-pulse-subtle">
                  Jetzt kostenlos testen
                </button>
                <button onClick={() => scrollToSection('live-playground')} className="w-full sm:w-auto bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-base font-semibold py-4 px-8 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer">
                  <Sparkles size={16} className="text-emerald-500" /> Demo ansehen
                </button>
              </div>

              {/* Gold Stars social proof directly next to buttons */}
              <div className="flex items-center gap-3">
                <div className="flex text-amber-500">
                  <Star size={16} fill="currentColor" />
                  <Star size={16} fill="currentColor" />
                  <Star size={16} fill="currentColor" />
                  <Star size={16} fill="currentColor" />
                  <Star size={16} fill="currentColor" />
                </div>
                <span className="text-sm font-semibold text-slate-600">
                  Genutzt von über 100 Wohnungen deutschlandweit
                </span>
              </div>
            </div>

            {/* Right Column: Dynamic Operating Calendar Mockup Preview */}
            <div className="lg:col-span-5 relative w-full max-w-lg mx-auto lg:ml-auto">
              <div className="relative bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-205/60">
                
                {/* Simulated Web Application Header */}
                <div className="bg-slate-100 border-b border-slate-200 p-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-widest">kwateraOS Live</span>
                </div>
                
                {/* Content Panel */}
                <div className="p-4 bg-slate-50 text-slate-800 space-y-4">
                  
                  {/* Calendar Widget View - Professional PMS Gantt style occupancy plan */}
                  <div className="bg-white border border-slate-200/80 rounded-xl p-3.5 space-y-3 shadow-xs">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-[#10B981]" />
                        <span className="font-display font-semibold text-xs text-slate-700">kwateraOS Belegungsplan (Mai)</span>
                      </div>
                      <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] text-emerald-700 font-bold">
                         <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
                         <span>87% Belegt</span>
                      </div>
                    </div>
                    
                    {/* Gantt Timeline Board representing multiple properties and dates */}
                    <div className="space-y-2 text-[10px] font-sans">
                      {/* Timeline Header (Days of week + date columns) */}
                      <div className="grid grid-cols-12 gap-1 border-b border-slate-200 pb-1.5 text-slate-400 font-bold font-mono text-center">
                        <div className="col-span-4 text-left font-sans text-[9px] uppercase tracking-wider text-slate-500">Unterkunft</div>
                        <div>01.</div>
                        <div>02.</div>
                        <div>03.</div>
                        <div>04.</div>
                        <div>05.</div>
                        <div>06.</div>
                        <div>07.</div>
                        <div>08.</div>
                      </div>

                      {/* Row 1: App Dortmund */}
                      <div className="grid grid-cols-12 gap-1 items-center py-0.5">
                        <div className="col-span-4 text-slate-700 font-semibold truncate pr-1" title="App. Dortmund 2B">App. Dortmund 2B</div>
                        {/* Booking Bar: Schulz Hochbau (6 guests), spans 5 days */}
                        <div className="col-span-5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-800 font-bold rounded py-0.5 text-[8.5px] truncate text-center relative z-10" title="Schulz Hochbau (6 Gäste) — Bestätigt">
                          Schulz (6)
                        </div>
                        {/* Empty day */}
                        <div className="bg-slate-100 border border-slate-200/80 rounded h-4.5"></div>
                        {/* Booking Bar: Vogel, spans 2 days */}
                        <div className="col-span-2 bg-blue-500/20 border border-blue-500/40 text-blue-800 font-bold rounded py-0.5 text-[8.5px] truncate text-center" title="Vogel Trockenbau (5 Gäste) — Bestätigt">
                          Vogel (5)
                        </div>
                      </div>

                      {/* Row 2: App Frankfurt */}
                      <div className="grid grid-cols-12 gap-1 items-center py-0.5">
                        <div className="col-span-4 text-slate-700 font-semibold truncate pr-1" title="App. Frankfurt">App. Frankfurt</div>
                        {/* Free 1 day */}
                        <div className="bg-slate-100 border border-slate-200/80 rounded h-4.5"></div>
                        {/* Booking Bar: Kot Ausbau, spans 6 days */}
                        <div className="col-span-6 bg-amber-500/20 border border-amber-500/40 text-amber-800 font-bold rounded py-0.5 text-[8.5px] truncate text-center" title="KOT Ausbau (3 Gäste) — Bestätigt">
                          KOT Ausbau (3)
                        </div>
                        {/* Free 1 day */}
                        <div className="bg-slate-100 border border-slate-200/80 rounded h-4.5"></div>
                      </div>

                      {/* Row 3: App Wolfsburg */}
                      <div className="grid grid-cols-12 gap-1 items-center py-0.5">
                        <div className="col-span-4 text-slate-700 font-semibold truncate pr-1" title="App. Wolfsburg West">App. Wolfsburg West</div>
                        {/* Booking Bar: Zimmerei Franke, spans 4 days */}
                        <div className="col-span-4 bg-purple-500/20 border border-purple-500/40 text-purple-800 font-bold rounded py-0.5 text-[8.5px] truncate text-center" title="Zimmerei Franke (2 Gäste) — Bestätigt">
                          Franke (2)
                        </div>
                        {/* Booking Bar: Brandt Putz, spans 4 days */}
                        <div className="col-span-4 bg-rose-500/20 border border-rose-500/40 text-rose-800 font-bold rounded py-0.5 text-[8.5px] truncate text-center" title="Brandt Putz (4 Gäste) — Bestätigt">
                          Brandt (4)
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3 Mini Metrics Info boxes */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-white border border-slate-200 rounded-xl p-2.5 text-center shadow-xs">
                      <div className="text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-0.5">Offene Rechn.</div>
                      <div className="font-display font-extrabold text-slate-800 text-base">4</div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-2.5 text-center shadow-xs">
                      <div className="text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-0.5">Morgen Check-In</div>
                      <div className="font-display font-extrabold text-slate-800 text-base">7</div>
                    </div>
                    <div className="bg-emerald-50/50 border border-emerald-500/10 rounded-xl p-2.5 text-center relative shadow-xs">
                      <div className="text-[9px] uppercase font-bold text-emerald-600 tracking-wider mb-0.5">MTD Umsatz</div>
                      <div className="font-display font-extrabold text-emerald-700 text-base">24.150 €</div>
                    </div>
                  </div>

                  {/* Visual auto responsive notification panel */}
                  <div className="bg-emerald-50 border border-emerald-500/20 rounded-xl p-3 relative shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute top-3 right-3 animate-ping"></span>
                    
                    <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold mb-1">
                      <MessageSquare size={13} /> Neue Plattform-Anfrage
                    </div>
                    <p className="text-[11px] text-slate-700 leading-snug">
                      <strong>Monteurzimmer.de:</strong> Unterkunft 3 – 2 Wochen ab 1. Juni erfasst. kwateraOS hat die Anfrage strukturiert angelegt und den Angebotsentwurf vorbereitet.
                    </p>
                    <div className="text-[8px] text-slate-400 mt-2 uppercase font-mono tracking-wide">Gerade eben verarbeitet</div>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Vertrauensleiste (Social Proof Bar) */}
      <section className="bg-[#ECFDF5] border-y border-emerald-100 py-6 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-extrabold tracking-[0.16em] text-emerald-800 mb-4 uppercase">
            VERTRAUEN VON ANBIETERN MIT 5 BIS 500+ UNTERKÜNFTEN
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {['kwatera24.com', 'Monteur-Apartments GmbH', 'TeamStay Berlin', 'WorkerHomes DE', 'RheinRuhr Logis'].map((name) => (
              <div key={name} className="px-5 py-2.5 bg-white border border-emerald-100 rounded-full text-xs font-display font-bold text-slate-800 shadow-sm transition-transform hover:scale-105">
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Kennzahlen-Leiste (Metric board) */}
      <section className="py-16 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y-0 lg:divide-x divide-slate-100">
            {[
              { val: '87%', label: 'Ø Belegungsrate' },
              { val: '3 Std.', label: 'Zeitersparnis täglich' },
              { val: '0 €', label: 'Verpasste Anfragen' },
              { val: '100+', label: 'Aktive Unterkünfte' },
            ].map((stat, i) => (
              <div key={i} className="text-center px-4">
                <div className="font-display font-extrabold text-4xl sm:text-5xl text-[#10B981] mb-2">{stat.val}</div>
                <div className="text-slate-500 font-bold tracking-tight text-sm uppercase">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Funktions-Section with Grid */}
      <section id="funktionen" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold tracking-wider px-3.5 py-1.5 rounded-full uppercase">
              ALLE FUNKTIONEN
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight text-slate-900 mt-5 mb-4">
              Alles, was Sie zur Verwaltung brauchen – in einem System
            </h2>
            <p className="text-lg text-slate-600">
              Keine Zettelwirtschaft, keine verpassten Anfragen, keine Doppelbuchungen. kwateraOS ist die zentrale Schaltzentrale für Ihre Monteurunterkünfte.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Functional Cards */}
            {[
              { icon: Calendar, title: "Belegungskalender", tag: "KERNFUNKTION", desc: "Alle Unterkünfte und Belegungen auf einen Blick. Farbkodiert, intuitiv bedienbar." },
              { icon: Zap, title: "Anfragen per E-Mail Parser", tag: "E-MAIL PARSER", desc: "Monteurzimmer.de, Deutschland-Monteurzimmer.de & Mein-Monteurzimmer senden automatische E-Mail-Inhalte, welche kwateraOS fehlerfrei ausliest." },
              { icon: FileText, title: "Intelligentes Rechnungssystem", tag: "DSGVO-KONFORM", desc: "Rechnungen, Umsatzsteuer, Mahnwesen und rechtssichere Exporte (inkl. XRechnung / ZUGFeRD) vollautomatisch erstellen." },
              { icon: MessageCircle, title: "WhatsApp & E-Mail", tag: "COMMUNITY-SCHNITTSTELLE", desc: "Zentraler Posteingang, automatische Antwortentwürfe in bis zu 57 Sprachen für internationale Handwerker-Teams." },
              { icon: BarChart3, title: "Dashboard & Kennzahlen", tag: "LIVE-DATEN", desc: "Überblicken Sie Umsatz, Belegungsraten und unbezahlte Rechnungen in Echtzeit ohne Excel-Tabellen." },
              { icon: Bell, title: "Check-in & Check-out Steuerung", tag: "NO-SHOW-SCHUTZ", desc: "Automatische Erinnerungsnachrichten an Mieter, Reinigungspläne und strukturierte Übergabeprotokolle." },
              { icon: Users, title: "Teamverwaltung & Rollen", tag: "3 TEAM-USER", desc: "Vollständige separate Zugänge für Bürokräfte, Reinigungsteam oder Eigentümer steuerbar." },
              { icon: Globe, title: "Support in 57 Sprachen", tag: "INTERNATIONAL", desc: "Erhöhen Sie die Buchungsquote von ausländischen Baukolonnen durch fehlerfreies Übersetzen von Anfragen." },
              { icon: RefreshCw, title: "iCal Portalanbindung", tag: "50+ PORTALE", desc: "Abgleich der Verfügbarkeitsdaten in Echtzeit mit Booking.com, Airbnb, kwatera24.com und 50 weiteren Plattformen." }
            ].map((feature, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200/60 hover:border-[#10B981] hover:bg-white hover:shadow-xl transition-all duration-300 rounded-2xl p-6 lg:p-8 flex flex-col justify-between group">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#10B981] flex items-center justify-center mb-6 group-hover:scale-105 transition-all">
                    <feature.icon size={24} />
                  </div>
                  <h3 className="text-xl font-display font-bold text-slate-900 mb-3">{feature.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">{feature.desc}</p>
                </div>
                <div className="inline-block self-start bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-1 rounded tracking-wider">
                  {feature.tag}
                </div>
              </div>
            ))}

          </div>
        </div>
      </section>


      {/* 6. So funktioniert's (3-Schritt-Erklärung) */}
      <section id="so-funktioniert" className="py-24 bg-slate-50 text-slate-800 border-t border-b border-slate-200/60 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <span className="bg-[#10B981]/15 text-[#0F9F70] text-xs font-bold tracking-widest px-3 py-1.5 rounded-full uppercase border border-[#10B981]/20 font-sans">
              SCHNELLES ONBOARDING
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-4 text-slate-900">
              In 3 Schritten zur automatisierten Vermietung
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative lg:gap-16">
            
            {/* Horizontal timeline linker */}
            <div className="hidden md:block absolute top-[52px] left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-emerald-500/5 via-[#10B981]/25 to-emerald-500/5" />

            {[
              { step: 1, title: 'Unterkunft anlegen', text: 'Geben Sie Ausstattung, Mindestaufenthalt, Preise pro Unterkunft und Bilder ein. Unser Team steht Ihnen beim Onboarding helfend zur Seite.' },
              { step: 2, title: 'Kanäle verbinden', text: 'Taktieren Sie E-Mail-Importe und iCal-Streams für alle wichtigen Buchungsportale sowie WhatsApp Business. kwateraOS konsolidiert alle Bestände.' },
              { step: 3, title: 'Entspannt vermieten', text: 'kwateraOS empfängt Anfragen, bereitet Angebote vor, generiert automatisierte Belege bei Abreise und steuert Ihr Team. Sie behalten die volle Entscheidung.' }
            ].map((stepItem, idx) => (
              <div key={idx} className="relative flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full bg-white border-4 border-[#10B981] flex flex-col items-center justify-center font-display mb-6 shadow-md relative z-10">
                  <span className="text-[10px] text-[#0F9F70] font-bold uppercase tracking-wider">Schritt</span>
                  <span className="text-3xl font-extrabold text-slate-800 leading-none mt-0.5">{stepItem.step}</span>
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 mb-3">{stepItem.title}</h3>
                <p className="text-slate-600 text-sm font-normal leading-relaxed max-w-sm">{stepItem.text}</p>
              </div>
            ))}

          </div>
        </div>
      </section>


      {/* ----------------- EXTREMELY POWERFUL INTERACTIVE FLOW SANDBOX ----------------- */}
      <section id="live-playground" className="py-24 bg-slate-100 text-slate-800 border-t border-b border-slate-200 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000002_1px,transparent_1px),linear-gradient(to_bottom,#00000002_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-[#10B981]/5 blur-[130px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 font-sans">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="bg-[#10B981]/20 text-[#0F9F70] text-xs font-bold tracking-wider px-3.5 py-1.5 rounded-full uppercase border border-[#10B981]/25">
              ECHTZEIT-SIMULATION (LIVE AUSPROBIEREN)
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-4 mb-4 text-slate-900">
              Erleben Sie das kwateraOS-System live im Einsatz
            </h2>
            <p className="text-slate-600">
              Interagieren Sie mit unserem Live-System: Legen Sie Unterkünfte an, simulieren Sie eingehende Buchungswünsche und sehen Sie, wie unsere virtuelle KI-Assistentin Mia neue Anfragen für Sie im System strukturiert.
            </p>
          </div>

          {/* Tab Navigation for Sandbox */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            <button 
              onClick={() => setInteractiveTab('eingang')}
              className={`px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 border ${
                interactiveTab === 'eingang' 
                  ? 'bg-[#10B981] text-white border-[#10B981] shadow-md' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Zap size={16} />
              1. Omnichannel-Anfrage-Verlauf
            </button>
            <button 
              onClick={() => setInteractiveTab('objekte')}
              className={`px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 border ${
                interactiveTab === 'objekte' 
                  ? 'bg-[#10B981] text-white border-[#10B981] shadow-md' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Building2 size={16} />
              2. Unterkünfte anlegen
            </button>
            <button 
              onClick={() => setInteractiveTab('ical')}
              className={`px-5 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-2 border ${
                interactiveTab === 'ical' 
                  ? 'bg-[#10B981] text-white border-[#10B981] shadow-md' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <RefreshCw size={16} />
              3. iCal Syncer (Booking.com & 50+)
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 lg:p-10 shadow-lg text-slate-800">
            
            {/* PLAYGROUND TAB 1: OMNICHANNEL PIPELINE */}
            {interactiveTab === 'eingang' && (
              <div className="grid lg:grid-cols-12 gap-8 items-stretch animate-in fade-in duration-300">
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 mb-4 tracking-tight leading-tight">
                      Egal über welchen Weg die Buchungsanfrage kommt: kwateraOS erfasst diese sicher und zuverlässig
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6 font-normal">
                      Wählen Sie einen der Eingangskanäle. Die Daten fließen nahtlos in kwateraOS ein. Das Live-System liest die Anfrage automatisch aus, extrahiert wichtige Metadaten (Personenanzahl, Tage, Name) und bereitet alles für Ihren Angebotsprozess vor.
                    </p>
 
                     <div className="space-y-2 mb-6">
                       <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Eingangskanal wählen:</p>
                       <div className="grid grid-cols-2 gap-2">
                         {[
                           { key: 'deutschland_monteurzimmer', name: 'Deutschland-Monteurzimmer.de', icon: Globe },
                           { key: 'monteurzimmer_de', name: 'monteurzimmer.de', icon: Globe },
                           { key: 'mein_monteurzimmer', name: 'Mein-Monteurzimmer.de', icon: Globe },
                           { key: 'telefon', name: 'Per Telefon direkt', icon: Phone },
                           { key: 'whatsapp', name: 'WhatsApp Nachricht', icon: Smartphone },
                           { key: 'airbnb', name: 'AirBnB', icon: Globe },
                           { key: 'booking', name: 'Booking.com', icon: Calendar },
                           { key: 'andere', name: 'Andere Kanäle', icon: MessageSquare },
                         ].map((sourceItem) => (
                           <button
                             key={sourceItem.key}
                             onClick={() => setSelectedSource(sourceItem.key as any)}
                             className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition-all ${
                               selectedSource === sourceItem.key 
                                 ? 'bg-emerald-50 border-[#10B981] text-emerald-800 shadow-xs'
                                 : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                             }`}
                           >
                             <sourceItem.icon size={14} className="text-[#10B981]" />
                             <span className="truncate text-[10px] sm:text-[11px]">{sourceItem.name}</span>
                           </button>
                         ))}
                       </div>
                     </div>
                   </div>
 
                   <button
                     onClick={() => runExtractionSimulation(selectedSource)}
                     disabled={pipelineStep === 'incoming' || pipelineStep === 'parsing'}
                     className="w-full bg-[#10B981] hover:bg-[#059669] disabled:bg-slate-100 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm border border-transparent"
                   >
                     <Zap size={16} />
                     {pipelineStep === 'incoming' && 'Simuliere Eingang...'}
                     {pipelineStep === 'parsing' && 'Zustellung & Daten-Extraktion...'}
                     {pipelineStep === 'idle' && 'Simulierte Anfrage auslösen'}
                     {pipelineStep === 'created_inquiry' && 'Erneut testen'}
                   </button>
                 </div>
 
                 <div className="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-300/70 p-6 flex flex-col justify-between shadow-xs">
                   <div>
                     <div className="flex justify-between items-center mb-4">
                       <span className="text-[10px] uppercase font-mono tracking-widest text-[#0F9F70] font-bold">Parsing Pipeline</span>
                       <span className="text-[10px] text-slate-400 font-mono">Keine Daten gehen verloren</span>
                     </div>
 
                     <div className="space-y-4">
                       
                       {/* Step 1 */}
                       <div className="flex items-start gap-3 p-3 bg-white border border-slate-200 rounded-xl transition-all shadow-xs">
                         <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#10B981] flex items-center justify-center font-extrabold text-sm shrink-0 border border-emerald-100">1</div>
                         <div>
                           <p className="text-[10.5px] font-bold uppercase text-slate-500">Roh-Eingang von Kommunikations-Plattform</p>
                           <p className="text-xs text-slate-800 mt-1 font-semibold">
                             {selectedSource === 'whatsapp' && '➔ Eingehende WhatsApp-Textnachricht eines Mieters.'}
                             {selectedSource === 'monteurzimmer_de' && '➔ E-Mail Buchungswunsch über Monteurzimmer.de.'}
                             {selectedSource === 'deutschland_monteurzimmer' && '➔ E-Mail Buchungsanfrage über Deutschland-Monteurzimmer.de.'}
                             {selectedSource === 'mein_monteurzimmer' && '➔ E-Mail Buchungsanfrage über Mein-Monteurzimmer.de.'}
                             {selectedSource === 'telefon' && '➔ Aufgenommener Kundenanruf (transkribiert im Hintergrund von unserer KI).'}
                             {selectedSource === 'airbnb' && '➔ Buchungsanfrage direkt über das Airbnb-Portal.'}
                             {selectedSource === 'booking' && '➔ Reservierungsanfrage direkt über Booking.com.'}
                             {selectedSource === 'andere' && '➔ Eingehende Nachricht über andere Kommunikationskanäle (wie E-Mail, Kontaktformular etc.).'}
                           </p>
                         </div>
                       </div>
 
                       {/* Step 2 */}
                       <div className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                         pipelineStep === 'parsing' || pipelineStep === 'created_inquiry'
                           ? 'bg-white border-emerald-500/20 shadow-xs' 
                           : 'bg-white/40 border-slate-200 opacity-60'
                       }`}>
                         <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#10B981] flex items-center justify-center font-extrabold text-sm shrink-0 border border-emerald-100">2</div>
                         <div className="flex-1">
                           <p className="text-[10.5px] font-bold uppercase text-slate-500">kwateraOS Daten-Extraktion</p>
                           <p className="text-xs text-slate-800 mt-1 font-medium">
                             {pipelineStep === 'idle' || pipelineStep === 'incoming' ? 'Warte auf Aktivierung...' : 'Erfasst Kontaktdaten, gewünschte Bettenanzahl, Aufenthaltsdauer und Standort.'}
                           </p>
                         </div>
                       </div>
 
                       {/* Step 3 */}
                       <div className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                         pipelineStep === 'created_inquiry'
                           ? 'bg-emerald-50 border-emerald-500/30 shadow-xs' 
                           : 'bg-white/40 border-slate-200 opacity-60'
                       }`}>
                         <div className="w-8 h-8 rounded-lg bg-[#10B981] text-white flex items-center justify-center font-extrabold text-sm shrink-0 shadow-xs">3</div>
                         <div className="flex-1">
                           <p className="text-[10.5px] font-bold uppercase text-[#0F9F70]">Als qualifizierte Anfrage hinterlegt</p>
                           <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                             Anfrage ist angelegt ➔ Jetzt kann der <strong>Angebotsworkflow</strong> starten. Sie ist noch nicht im Belegungskalender fest gebucht.
                           </p>
                          
                          {pipelineStep === 'created_inquiry' && (
                            <div className="mt-3 p-3 bg-white border border-emerald-500/20 rounded-lg space-y-2 shadow-xs">
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold uppercase px-1.5 py-0.5 rounded border border-emerald-200">Angebot als Entwurf bereit</span>
                              <p className="text-[11px] text-slate-600 italic">"Gefundene Unterkunft passt perfekt! Angebot kann wahlweise komplett automatisch (BETA Mode) oder erst nach menschlicher Freigabe übermittelt werden."</p>
                              <div className="flex gap-2">
                                <button onClick={() => alert('Angebot gesendet! In echt geht jetzt eine E-Mail / WhatsApp an den Kunden.')} className="bg-[#10B981] text-white text-[10px] font-bold px-2.5 py-1.5 rounded hover:bg-emerald-600 transition-colors cursor-pointer">
                                  Angebot senden
                                </button>
                                <button onClick={() => alert('Entwurf gelöscht. Sie können nun manuell kalkulieren.')} className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-1.5 rounded hover:bg-slate-200 transition-colors cursor-pointer border border-slate-200">
                                  Verwerfen / Manuell bearbeiten
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Centralized Inquiry Log database mock */}
                  <div className="border-t border-slate-200 pt-4 mt-6">
                    <p className="text-xs text-slate-400 font-bold uppercase mb-2">Gesammelte Anfragedaten (Zentralisiertes Postfach):</p>
                    <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                      {inquiries.map((inq, idx) => (
                        <div key={inq.id} className="text-xs bg-white border border-slate-200 rounded-lg p-3 shadow-xs text-slate-800">
                          <div className="flex justify-between items-center text-slate-500 font-bold text-[10px] mb-1">
                            <span className="text-emerald-800 bg-emerald-50 border border-emerald-200/50 px-2 py-0.5 rounded uppercase font-semibold">
                              {inq.source === 'whatsapp' ? 'WhatsApp' : inq.source === 'monteurzimmer_de' ? 'Monteurzimmer.de' : inq.source === 'deutschland_monteurzimmer' ? 'Deutschland-MZ' : 'Kundenanruf'}
                            </span>
                            <span>{idx === 0 && pipelineStep === 'created_inquiry' ? 'Gerade eben' : 'Vorhin'}</span>
                          </div>
                          <div className="text-slate-800 mt-1 font-semibold">
                            Kunde: {inq.company} ({inq.senderName}) | {inq.numberOfWorkers} Monteure, {inq.durationNights} Nächte
                          </div>
                          <p className="text-slate-600 text-[11px] italic mt-1 bg-slate-50 p-2 rounded border border-slate-100">"{inq.messageText}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PLAYGROUND TAB 2: PROPERTIES CREATOR */}
            {interactiveTab === 'objekte' && (
              <div className="grid lg:grid-cols-12 gap-8 items-stretch animate-in fade-in duration-300">
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-display font-bold text-slate-900 mb-4">
                      Objektverwaltung & Unterkünfte
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">
                      Legen Sie Ihre Monteurwohnungen oder kompletten Zinshäuser spielend leicht an. Definieren Sie Standorte, Gesamt-Unterkünfte (Verbindungskompaktheit) und Standardpreise.
                    </p>

                    {propNotification && (
                      <div className="p-3 bg-emerald-55 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold mb-3">
                        {propNotification}
                      </div>
                    )}

                    <form onSubmit={handleAddProperty} className="space-y-3.5 bg-slate-50 border border-slate-250 p-5 rounded-2xl">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Objektname / Bezeichnung</label>
                        <input 
                          type="text"
                          required
                          placeholder="z.B. Pension Hamburg Mitte"
                          value={propName}
                          onChange={(e) => setPropName(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-[#10B981]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex-1">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Standort (Stadt)</label>
                          <input 
                            type="text"
                            required
                            placeholder="z.B. Hamburg"
                            value={propLocation}
                            onChange={(e) => setPropLocation(e.target.value)}
                            className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-[#10B981]"
                          />
                        </div>
                        <div className="w-24">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Unterkünfte</label>
                          <input 
                            type="number"
                            min="1"
                            max="30"
                            value={propUnits}
                            onChange={(e) => setPropUnits(Number(e.target.value))}
                            className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-[#10B981]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Preis pro Bett/Nacht (€)</label>
                        <input 
                          type="number"
                          min="10"
                          max="150"
                          value={propPrice}
                          onChange={(e) => setPropPrice(Number(e.target.value))}
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-[#10B981]"
                        />
                      </div>
                      <button type="submit" className="w-full bg-[#10B981] hover:bg-[#059669] text-white py-3 rounded-lg text-xs font-bold transition-all cursor-pointer">
                        Unterkunft registrieren
                      </button>
                    </form>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-slate-50 border border-slate-250 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
                      <span className="font-display font-bold text-sm text-slate-800">Registrierte Unterkünfte in kwateraOS</span>
                      <span className="text-xs text-slate-500">{properties.length} aktive Standorte</span>
                    </div>

                    <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                      {properties.map(p => (
                        <div key={p.id} className="p-3 bg-white border border-slate-200 rounded-xl flex justify-between items-center hover:border-[#10B981] transition-all shadow-xs text-slate-800">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-emerald-50 text-[#10B981] flex items-center justify-center rounded-lg border border-emerald-100">
                              <Building2 size={18} />
                            </div>
                            <div>
                              <h5 className="font-bold text-xs text-slate-800">{p.name}</h5>
                              <p className="text-[10px] text-slate-500 mt-0.5">Ort: {p.location} | {p.units} separate Unterkünfte</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-[#10B981] block">{p.pricePerNight} €</span>
                            <span className="text-[8px] text-slate-400 uppercase font-semibold">pro Nacht</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            {/* PLAYGROUND TAB 3: ICAL SYNC */}
            {interactiveTab === 'ical' && (
              <div className="grid lg:grid-cols-12 gap-8 items-stretch animate-in fade-in duration-300">
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-display font-bold text-slate-900 mb-4">
                      iCal-Feeds & Portal-Schnittstellen
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-1.5">
                      Verbinden Sie Booking.com, Airbnb und über 50 weitere Belegungsportale vollkommen barrierefrei per Standard iCal Link.
                    </p>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">
                      kwateraOS gleicht die Kalenderdaten zyklisch ab, blockiert Ausläufe und verhindert so effektiv Doppelbuchungen.
                    </p>

                    {icalNotification && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#0F9F70] rounded-xl text-xs font-semibold mb-3 shadow-xs">
                        {icalNotification}
                      </div>
                    )}

                    <form onSubmit={handleAddIcalFeed} className="space-y-3 bg-slate-50 border border-slate-250 p-4 rounded-xl">
                      <div>
                        <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Plattform Name</label>
                        <input 
                          type="text"
                          required
                          value={customPortal}
                          onChange={(e) => setCustomPortal(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">iCalexport URL-Link</label>
                        <input 
                          type="url"
                          required
                          value={customIcalUrl}
                          onChange={(e) => setCustomIcalUrl(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg text-slate-800"
                        />
                      </div>
                      <button type="submit" className="w-full bg-[#10B981] hover:bg-[#059669] text-white py-2.5 rounded-lg text-xs font-bold cursor-pointer">
                        iCal-Stream verbinden
                      </button>
                    </form>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-slate-50 border border-slate-250 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
                        <span className="text-sm font-bold text-slate-800">Verknüpfte iCal-Datenströme</span>
                        <button
                          onClick={handleIcalSyncTrigger}
                          disabled={syncStatus === 'syncing'}
                          className="text-[11px] font-bold text-[#10B981] hover:text-[#059669] bg-emerald-50 border border-emerald-250/50 px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw size={12} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
                          {syncStatus === 'syncing' ? 'Synchronisiere...' : 'Jetzt anstoßen'}
                        </button>
                      </div>

                      <div className="space-y-3">
                        {icalConnections.map(ic => (
                          <div key={ic.id} className="p-3 bg-white border border-slate-200 rounded-xl flex justify-between items-center text-xs text-slate-800 shadow-xs">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                <span className="font-bold text-slate-800">{ic.portalName}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono block mt-1 truncate max-w-xs">{ic.url}</span>
                            </div>
                            <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 shrink-0">
                              {ic.lastSynced}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 border-t border-slate-200 pt-4 text-[11px] text-slate-400 flex items-center gap-2">
                      <Shield size={14} className="text-[#10B981]" />
                      Ohne teuren Channel Manager: Synchronisiert direkt alle führenden Portale (inkl. Booking.com, Airbnb, kwatera24 & 50+ weitere).
                    </div>
                  </div>
                </div>
              )}

          </div>

        </div>
      </section>


      {/* ----------------- CORE REQUIREMENT: HOW TO COMMUNICATE WITH MIA ----------------- */}
      <section id="how-to-communicate" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="bg-emerald-50 text-emerald-800 text-xs font-extrabold tracking-wider px-3.5 py-1.5 rounded-full uppercase border border-emerald-200">
              VIRTUELLE KI-ASSISTENTIN
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight mt-5 mb-4">
              Wie kommuniziere ich mit der KI-Assistentin Mia?
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Mia ist Ihre virtuelle KI-Assistentin, die speziell auf Monteurwohnungen geschult ist. Kommunizieren Sie ganz einfach per WhatsApp oder Telefon mit ihr – genau wie mit einer echten Mitarbeiterin.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 items-stretch max-w-6xl mx-auto">
            
            {/* Left Column Controls */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200">
              <div>
                <div className="flex gap-2 mb-8 bg-slate-200/50 p-1 rounded-xl">
                  <button
                    onClick={() => setCommMode('whatsapp')}
                    className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
                      commMode === 'whatsapp' ? 'bg-[#10B981] text-white shadow-sm' : 'text-slate-600 hover:text-[#10B981]'
                    }`}
                  >
                    WhatsApp
                  </button>
                  <button
                    onClick={() => setCommMode('telefon')}
                    className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
                      commMode === 'telefon' ? 'bg-[#10B981] text-white shadow-sm' : 'text-slate-600 hover:text-[#10B981]'
                    }`}
                  >
                    Telefon / Anruf
                  </button>
                </div>

                {commMode === 'whatsapp' ? (
                  <div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full uppercase">KOMMUNIKATION VIA WHATSAPP</span>
                    <h4 className="text-xl font-display font-extrabold text-slate-900 mt-4 mb-3">Flexibles WhatsApp-Meldewesen</h4>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6">
                      Schreiben Sie einfach Ihrer KI-Assistentin Mia auf WhatsApp. Sie liefert Ihnen sofort präzise Auswertungen Ihrer Unterkunftsauslastung und Finanzen – mobil und ohne dass Sie einen PC aufklappen müssen.
                    </p>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full uppercase">HINTERGRUND ANRUFER-PARSING</span>
                    <h4 className="text-xl font-display font-extrabold text-slate-900 mt-4 mb-3">Mia übernimmt das Telefonat</h4>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6">
                      Wenn Sie gerade beschäftigt oder auf der Baustelle sind, übernimmt Ihre KI-Assistentin Mia das Gespräch. Sie klärt Buchungszeiträume, prüft freie Betten und erfasst alle Anruferdaten im Hintergrund direkt als qualifizierte Anfrage.
                    </p>
                  </div>
                )}

                {/* Example Questions list (Beispielfragen) */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Beispielfragen, die Sie stellen können:</p>
                  {[
                    "Wie viele Anfragen haben wir heute erhalten?",
                    "Welche Debitoren-Rechnungen sind noch unbezahlt?",
                    "Welche Belegungsverlängerungen gab es heute?",
                    "Wie hoch ist unser Umsatz für diesen Monat?",
                    "Wie viele Objekte sind ab morgen bezugsfertig?"
                  ].map((q, qidx) => (
                    <div key={qidx} className="flex gap-2.5 items-start bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="w-5 h-5 rounded-full bg-emerald-50 text-[#10B981] font-bold text-xs flex items-center justify-center shrink-0">{qidx + 1}</span>
                      <span className="text-xs text-slate-700 font-semibold italic">"{q}"</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column Simulated Screen Box */}
            <div className="lg:col-span-7 bg-white text-slate-800 rounded-2xl border border-slate-200 relative shadow-xl p-5 sm:p-7 flex flex-col justify-between font-sans">
              
              {/* WhatsApp Mock Screen view */}
              {commMode === 'whatsapp' ? (
                <div className="space-y-4">
                  {/* Fake WA Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-full bg-[#10B981] text-white flex items-center justify-center font-bold text-xs font-mono relative">
                        Mia
                        <span className="w-2.5 h-2.5 rounded-full bg-green-400 absolute bottom-0 right-0 border-2 border-white"></span>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-slate-800">Mia (KI-Assistentin)</h5>
                        <p className="text-[9px] text-[#0F9F70] font-bold uppercase tracking-wider">Online</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">Kanal: WhatsApp Business</span>
                  </div>

                  {/* Chat messages */}
                  <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1 text-xs">
                    
                    {/* Bot greeting */}
                    <div className="flex justify-start max-w-[85%]">
                      <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-xs">
                        <p className="text-slate-400 text-[10px] font-semibold mb-1">Mia ➔ 09:15</p>
                        <p className="text-slate-700 leading-relaxed font-semibold">
                          Guten Morgen! Hier ist Ihr kwateraOS Tages-Report für Ihre Wohnungen:
                        </p>
                        <ul className="mt-2 space-y-1 text-slate-600 font-medium">
                          <li>• <strong>5 neue Anfragen</strong> seit gestern Abend vorliegend.</li>
                          <li>• <strong>Umsatz heute:</strong> 1.150 € eingeplant.</li>
                          <li>• <strong>3 Verlängerungswünsche</strong> registriert.</li>
                          <li>• <strong>Auslastungsquote:</strong> 88% gesamt.</li>
                        </ul>
                      </div>
                    </div>

                    {/* User asking info */}
                    <div className="flex justify-end max-w-[85%] ml-auto">
                      <div className="bg-emerald-50 border border-[#10B981]/25 p-3 rounded-2xl rounded-tr-none text-right shadow-xs">
                        <p className="text-emerald-700 text-[10px] font-semibold mb-1">Sie ➔ 09:16</p>
                        <p className="text-slate-800 font-bold">Wie viele Wohneinheiten sind aktuell frei?</p>
                      </div>
                    </div>

                    {/* Bot structured answers */}
                    <div className="flex justify-start max-w-[85%]">
                      <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-xs">
                        <p className="text-slate-400 text-[10px] font-semibold mb-1">Mia ➔ 09:17</p>
                        <p className="text-slate-700 leading-relaxed">
                          Aktuell sind <strong>4 von 35 Wohnungen</strong> sofort bezugsfertig gereinigt. Die freien Kapazitäten betreffen:
                        </p>
                        <ul className="mt-1 space-y-1 text-emerald-700 font-mono font-bold">
                          <li>• Wohnung 102 (Frankfurt, für 4 Personen)</li>
                          <li>• Appartement 2B (Dortmund, für 2 Personen)</li>
                          <li>• Apartment West (Wolfsburg, für 3 Personen)</li>
                        </ul>
                      </div>
                    </div>

                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  
                  {/* Dialing caller UI mockup representation */}
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                        <Phone size={14} className="text-emerald-500 animate-pulse" />
                      </div>
                      <span className="text-xs font-bold text-slate-800">kwateraOS Mia &lt;➔&gt; Telefon-Zentrale</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-red-50 border border-red-100 px-2 py-0.5 rounded text-[9.5px] text-red-600 font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                      <span>ANRUF LÄUFT...</span>
                    </div>
                  </div>

                  {/* Transcribed Interactive Chat Script Block */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-3.5 shadow-xs">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 tracking-wider pb-2 border-b border-slate-200/60">
                      <span>Live-Gesprächstranskription</span>
                      <span className="font-mono text-slate-500">Dauer: 01:15 Min</span>
                    </div>
                    
                    <div className="space-y-3 text-xs overflow-y-auto max-h-[200px] pr-1">
                      {/* Dialogue Part 1 */}
                      <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-200/80 shadow-xs">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Anrufer (Herr Schulz):</span>
                        <p className="text-slate-800 italic font-medium leading-relaxed">
                          "Hallo, suchen dringend eine Unterkunft für 5 Mitarbeiter in Frankfurt am Main ab dem 15. Juni. Am liebsten für rund 3 Wochen."
                        </p>
                      </div>

                      {/* Dialogue Part 2 */}
                      <div className="space-y-1 bg-emerald-50/40 p-2.5 rounded-lg border border-emerald-500/15 shadow-xs">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide">Mia (KI-Assistentin):</span>
                        <p className="text-slate-800 italic leading-relaxed font-semibold">
                          "Guten Tag! Ich prüfe das sofort in unserem System für Frankfurt... Ja, wir haben dort das Apartment 'Frankfurt Main-West' frei. Das hat 6 Betten und kostet 28 Euro pro Bett und Nacht. Wäre das für Sie passend?"
                        </p>
                      </div>

                      {/* Dialogue Part 3 */}
                      <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-200/80 shadow-xs">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Anrufer (Herr Schulz):</span>
                        <p className="text-slate-800 italic font-medium leading-relaxed">
                          "Ja, das klingt perfekt! Bitte reservieren Sie das für uns und schicken Sie das Angebot an info@schulz-hochbau.de."
                        </p>
                      </div>

                      {/* Dialogue Part 4 */}
                      <div className="space-y-1 bg-emerald-50/40 p-2.5 rounded-lg border border-emerald-500/15 shadow-xs">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide">Mia (KI-Assistentin):</span>
                        <p className="text-slate-800 italic leading-relaxed font-semibold">
                          "Sehr gerne! Ich habe Ihre Daten erfasst. Die Anfrage wurde soeben in kwateraOS gespeichert, und der fertige Angebotsentwurf liegt bereits in Ihrem Posteingang bereit."
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Extract NLP Badges indicating the automated database save */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-extrabold uppercase text-[#0F9F70]">Automatisch extrahierte Metadaten & Status:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg text-center">
                        <div className="text-[8px] text-slate-400 font-bold uppercase">Standort</div>
                        <div className="text-xs text-slate-700 font-bold">Frankfurt</div>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg text-center">
                        <div className="text-[8px] text-slate-400 font-bold uppercase">Personen</div>
                        <div className="text-xs text-slate-700 font-bold">5 Gäste</div>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg text-center">
                        <div className="text-[8px] text-slate-400 font-bold uppercase">Zeitraum</div>
                        <div className="text-xs text-slate-700 font-semibold text-[10px]">15.06 - 06.07</div>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-lg text-center shadow-xs">
                        <div className="text-[8px] text-emerald-800 font-bold uppercase">Status</div>
                        <div className="text-[9.5px] text-[#0F9F70] font-extrabold">Gespeichert ✓</div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Status input mimic at bottom */}
              <div className="border-t border-slate-200 pt-4 mt-6 flex justify-between items-center text-xs text-slate-400">
                <span>Konfiguriert über kwateraOS Admin</span>
                <span className="text-[#10B981] font-bold">✓ SSL verschlüsselt</span>
              </div>

            </div>

          </div>
        </div>
      </section>


      {/* ----------------- CORE REQUIREMENT: MENSCH-IM-KREIS FUNKTIONALITÄT ----------------- */}
      <section id="human-in-loop-section" className="py-24 bg-slate-50 border-t border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-6">
              <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold tracking-wider px-3.5 py-1.5 rounded-full uppercase border border-emerald-200">
                Smarte Assistenz
              </span>
              <h2 className="text-3xl md:text-[2.6rem] leading-tight font-display font-extrabold text-slate-900 tracking-tight mt-5 mb-6">
                Intelligente KI-Assistenz im Hintergrund – die finale Entscheidung liegt ganz bei Ihnen
              </h2>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6">
                Während die kwateraOS KI unermüdlich im Hintergrund arbeitet, Daten strukturiert, Angebote entwirft und Kalender synchronisiert, behalten Sie die absolute Kontrolle. Kein Angebot, keine Rechnung und keine Antwort verlässt das System ohne Ihre explizite, manuelle Freigabe.
              </p>
              <p className="text-slate-600 text-sm leading-relaxed mb-8">
                In den kwateraOS-Parametern steuern Sie individuell, welche Vorgänge vollautomatisch ablaufen und welche Ihrer vorherigen Erlaubnis bedürfen.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-white p-4.5 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Volle Berechtigungen</h4>
                  <p className="text-xs text-slate-500">Bestimmen Sie Regeln für automatische Antworten & iCal-Sperren.</p>
                </div>
                <div className="bg-white p-4.5 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Angebotskontrolle</h4>
                  <p className="text-xs text-slate-500">Prüfen Sie Preiskalkulationen, bevor der Mieter Sie einsehen kann.</p>
                </div>
              </div>
            </div>

            {/* Right Interactive Mock Cards Column */}
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-extrabold text-slate-400 tracking-wider uppercase mb-1">Simulierte Freigabeanfragen (Live interagieren):</p>
              
              {/* Approval Card 1 */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500"></div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[9px] bg-amber-100 text-amber-800 font-bold uppercase px-2 py-0.5 rounded">Unterkunfts-Verlängerung</span>
                    <h5 className="font-bold text-xs text-slate-900 mt-1.5">Möchte Herr Kowalski (Schulz Hochbau) verlängern?</h5>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Anfrage #8812</span>
                </div>
                <p className="text-xs text-slate-600 mb-4 bg-slate-50 p-2.5 rounded italic">
                  "Der Gast möchte die Buchung für Apartment Central Dortmund um weitere 2 Wochen bis 14. Juni ausweiten. Sollen wir blockieren und Rechnungsentwurf generieren?"
                </p>

                {approvedInvoices['inv-1'] === 'pending' ? (
                  <div className="flex gap-2">
                    <button onClick={() => setApprovedInvoices(prev => ({ ...prev, 'inv-1': 'approved' }))} className="bg-[#10B981] hover:bg-[#059669] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
                      Ja, verlängern
                    </button>
                    <button onClick={() => setApprovedInvoices(prev => ({ ...prev, 'inv-1': 'rejected' }))} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
                      Nein, Belegung sperren
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-bold text-center p-2 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {approvedInvoices['inv-1'] === 'approved' ? '✓ Buchung erfolgreich verlängert & Rechnungsentwurf erzeugt!' : '✗ Buchung wurde nicht verlängert.'}
                  </div>
                )}
              </div>

              {/* Approval Card 2 */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-500"></div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[9px] bg-purple-100 text-purple-800 font-bold uppercase px-2 py-0.5 rounded">Preiskorridor-Konflikt</span>
                    <h5 className="font-bold text-xs text-slate-900 mt-1.5">Rabatt-Freigabe für Großanfrage beantragt</h5>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Anfrage #8815</span>
                </div>
                <p className="text-xs text-slate-600 mb-4 bg-slate-50 p-2.5 rounded italic">
                  "Kunde möchte 80,00 € pro Unterkunft zahlen. Unser definierter Mindestpreis liegt bei 90,00 € für diesen Zeitraum. Gewähren wir die manuelle Ausnahme?"
                </p>

                {approvedInvoices['inv-2'] === 'pending' ? (
                  <div className="flex gap-2">
                    <button onClick={() => setApprovedInvoices(prev => ({ ...prev, 'inv-2': 'approved' }))} className="bg-[#10B981] hover:bg-[#059669] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
                      Sonderpreis gewähren
                    </button>
                    <button onClick={() => setApprovedInvoices(prev => ({ ...prev, 'inv-2': 'rejected' }))} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
                      Ablehnen / Mindesttarif halten
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-bold text-center p-2 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {approvedInvoices['inv-2'] === 'approved' ? '✓ Freigegeben: Angebot wird automatisch mit 80,00 € erstellt.' : '✗ Abgelehnt: Standardtarif von 90,00 € wird beibehalten.'}
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 7. Split-Sections (Visual Features in Action) */}
      <section id="kalender-details" className="py-24 bg-white overflow-hidden border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Split A */}
          <div className="grid lg:grid-cols-12 gap-16 items-center mb-24">
            <div className="lg:col-span-6">
              <span className="bg-emerald-50 text-[#10B981] text-xs font-extrabold tracking-wider px-3 py-1 rounded-full uppercase border border-emerald-100 shadow-sm">
                BELEGUNGSKALENDER
              </span>
              <h2 className="text-3xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight mt-6 mb-6">
                Alle Unterkünfte. Alle Buchungen. Ein Blick.
              </h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                Der kwateraOS Kalender zeigt Ihnen farblich codiert die Auslastung Ihrer Einheiten. Offene Anfragen werden Ihnen direkt zur zielgerichteten Nachverfolgung angezeigt. Wenn eine Buchung zugesagt ist, wird diese automatisch angelegt – so sind Doppelbuchungen systembedingt ausgeschlossen. Um Bestandsmietern Priorität zu einräumen, können Sie einzelne Objektkalender gezielt für Verlängerungen sperren.
              </p>
              
              <div className="space-y-4">
                {[
                  "Direkt im Blick: Offene Anfragen visualisiert zur Nachverfolgung",
                  "Automatisch angelegte Buchungen dämmen Doppelbuchungen sicher ein",
                  "Objektkalender für Verlängerungen sperren (für Bestandsmieter reservieren)",
                  "Echtzeit-Synchronität über Direct-Booking & alle iCal-Kanäle"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle className="text-[#10B981] shrink-0" size={18} />
                    <span className="text-sm text-slate-700 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Calendar UI Graphic Preview */}
            <div className="lg:col-span-6 relative">
              <div className="absolute inset-0 bg-[#ECFDF5] rounded-3xl transform rotate-2 max-w-lg mx-auto"></div>
              <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-w-lg mx-auto">
                <div className="bg-slate-100 p-3.5 flex gap-1.5 border-b border-slate-200">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                </div>
                
                <div className="p-4 bg-slate-50 text-slate-700">
                  <div className="grid grid-cols-4 gap-2 border-b border-slate-200 pb-2 mb-3 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    <span>Objekt</span>
                    <span>Montag 1</span>
                    <span>Dienstag 2</span>
                    <span>Mittwoch 3</span>
                  </div>
                  <div className="space-y-3">
                    {[
                      { name: "Wohnung 1", label: "Müller Bau", bg: "bg-[#10B981] text-white font-semibold" },
                      { name: "Wohnung 2", label: "Gesperrt (Reinigung)", bg: "bg-red-50 text-red-600 border border-red-200/80 font-semibold" },
                      { name: "Appartement A", label: "Schmidt El-Tech", bg: "bg-amber-50 text-amber-800 border border-amber-200 font-semibold" },
                      { name: "Appartement B", label: "Frei", bg: "bg-white text-slate-400 border border-slate-250 border-dashed font-normal" }
                    ].map((row, rIdx) => (
                      <div key={rIdx} className="grid grid-cols-4 gap-2 items-center text-xs">
                        <span className="font-bold text-[11px] text-slate-800">{row.name}</span>
                        <div className={`col-span-3 rounded-lg p-2 font-bold text-center text-[10px] ${row.bg}`}>
                          {row.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Split B */}
          <div className="grid lg:grid-cols-12 gap-16 items-center mb-24">
            
            {/* Left side UI Invoice preview */}
            <div className="lg:col-span-6 order-2 lg:order-1 relative">
              <div className="absolute inset-0 bg-[#ECFDF5] rounded-3xl transform -rotate-2 max-w-lg mx-auto"></div>
              <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-w-lg mx-auto p-6 sm:p-8">
                <div className="flex justify-between items-start border-b border-gray-100 pb-4 mb-4">
                  <div>
                    <h4 className="font-display font-extrabold text-[#10B981] text-xl">kwateraOS PMS</h4>
                    <span className="text-[9px] text-slate-400 font-mono">RECHNUNGS-GENERATOR</span>
                  </div>
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-2.5 py-0.5 rounded border border-emerald-200 uppercase">Bezahlt ✓</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Rechnungsnummer:</span>
                    <span className="font-bold text-slate-900">RE-2025-0914</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Mietzeitraum:</span>
                    <span className="font-bold text-slate-900">28 Übernachtungen</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Objektbelegung:</span>
                    <span className="font-bold text-slate-900">Apartment Central</span>
                  </div>
                  <div className="h-px bg-slate-100 my-4" />
                  
                  <div className="flex justify-between text-slate-700">
                    <span>28 Nächte × 45,00 €</span>
                    <span className="font-semibold">1.260,00 €</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>zzgl. 7% ermäßigte Umsatzsteuer</span>
                    <span>88,20 €</span>
                  </div>
                  
                  <div className="h-px bg-slate-100 my-4" />
                  <div className="flex justify-between text-sm font-extrabold text-slate-900">
                    <span>Bruttobetrag gesamt:</span>
                    <span className="text-[#10B981]">1.348,20 €</span>
                  </div>
                </div>

                <div className="mt-8 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center text-[10px] font-bold text-slate-500 tracking-wider">
                  XRECHNUNG XML + PDF EXPORT-READY
                </div>
              </div>
            </div>

            {/* Right side Text */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <span className="bg-emerald-50 text-[#10B981] text-xs font-extrabold tracking-wider px-3 py-1 rounded-full uppercase border border-emerald-100 shadow-sm">
                AUTOMATISCHE ABRECHNUNG
              </span>
              <h2 className="text-3xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight mt-6 mb-6">
                Rechnungen, die sich selbst schreiben.
              </h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                Vergessen Sie fehleranfällige Excel-Tabellen oder manuelle Word-Dokumente. kwateraOS erzeugt bei Auszug oder planmäßigem Abrechnungsintervall vollkommen gesetzeskonforme Rechnungen.
              </p>
              
              <div className="space-y-4">
                {[
                  "Automatische Exzellenz: Übernachtungssteuer und MwSt. korrekt kalkuliert",
                  "Voll kompatibel mit dem modernen XRechnung-Standard",
                  "Automatisiertes, faires Mahnwesen bei Zahlungsverzug",
                  "Direkter Dateiaustausch und Kassenbericht für Ihren Steuerberater"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle className="text-[#10B981] shrink-0" size={18} />
                    <span className="text-sm text-slate-700 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Split C: Reinigungs- & Mitarbeiter-Steuerung */}
          <div className="grid lg:grid-cols-12 gap-16 items-center">
            
            {/* Left side Text */}
            <div className="lg:col-span-6">
              <span className="bg-emerald-50 text-[#10B981] text-xs font-extrabold tracking-wider px-3 py-1 rounded-full uppercase border border-emerald-100 shadow-sm">
                REINIGUNG & BETTENWECHSEL
              </span>
              <h2 className="text-3xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight mt-6 mb-6">
                Sauberkeit auf Autopilot steuern.
              </h2>
              <p className="text-slate-600 mb-8 leading-relaxed">
                kwateraOS organisiert Ihre Zwischen- und Endreinigungen völlig flexibel. Sie steuern das Reinigungspersonal direkt per SMS oder WhatsApp an und weisen anstehende Bettenwechsel mit einem Klick zu. Konfigurieren Sie Reinigungsintervalle manuell ganz nach Ihren Bedürfnissen.
              </p>
              
              <div className="space-y-4 mb-6">
                {[
                  "Frei konfigurierbare Reinigungsintervalle (Zwischen- & Endreinigung)",
                  "Direkte Mitarbeiter-Ansteuerung via integrierte Benachrichtigung",
                  "Erinnerung an das Reinigungsteam bei fälligen Bettenwechseln",
                  "Vollständig manuell im System konfigurierbar & ampelgesteuert"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle className="text-[#10B981] shrink-0" size={18} />
                    <span className="text-sm text-slate-700 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side Interactive Mockup Card */}
            <div className="lg:col-span-6 relative">
              <div className="absolute inset-0 bg-[#ECFDF5] rounded-3xl transform rotate-2 max-w-lg mx-auto"></div>
              <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-w-lg mx-auto p-6 sm:p-7">
                <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                  <div>
                    <h4 className="font-display font-bold text-slate-900 text-sm">Automatisierte Reinigungs-Tasks</h4>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block">Personalsteuerung</span>
                  </div>
                  <div className="flex bg-slate-100 p-1 rounded-lg gap-1 shrink-0">
                    <button 
                      onClick={() => setCleaningTab('all')} 
                      className={`text-[9px] font-bold px-2 py-1 rounded transition-all cursor-pointer ${
                        cleaningTab === 'all' ? 'bg-white text-[#10B981] shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Alle
                    </button>
                    <button 
                      onClick={() => setCleaningTab('zwischen')} 
                      className={`text-[9px] font-bold px-2 py-1 rounded transition-all cursor-pointer ${
                        cleaningTab === 'zwischen' ? 'bg-white text-[#10B981] shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Zwischenreinigung
                    </button>
                    <button 
                      onClick={() => setCleaningTab('end')} 
                      className={`text-[9px] font-bold px-2 py-1 rounded transition-all cursor-pointer ${
                        cleaningTab === 'end' ? 'bg-white text-[#10B981] shadow-xs' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Endreinigung
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[220px] overflow-y-auto mb-4">
                  {cleaningItems
                    .filter(item => cleaningTab === 'all' || (cleaningTab === 'zwischen' && item.type === 'Zwischenreinigung') || (cleaningTab === 'end' && item.type === 'Endreinigung'))
                    .map(item => (
                      <div key={item.id} className="p-3 bg-slate-50 hover:bg-slate-100/50 border border-slate-200/60 rounded-xl flex justify-between items-center text-xs transition-colors">
                        <div>
                          <div className="flex items-center gap-1.5 font-bold text-slate-800">
                            <span className={`w-2 h-2 rounded-full ${item.status === 'Erledigt' ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`}></span>
                            <span>{item.unit}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {item.type} • <span className="font-semibold text-[#10B981]">{item.staff}</span>
                          </p>
                          <span className="text-[9px] bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded font-mono mt-1 inline-block">
                            {item.customNote}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-bold text-slate-500 block">{item.time}</span>
                          <button 
                            onClick={() => {
                              setCleaningNotify(`✓ WhatsApp-Erinnerung an ${item.staff} gesendet (${item.type} + fälligen Bettenwechsel für ${item.unit} bestätigt!)`);
                              setTimeout(() => setCleaningNotify(''), 5000);
                            }}
                            className="mt-1 text-[9px] bg-emerald-50 text-[#10B981] hover:bg-emerald-100 px-2 py-1 rounded border border-emerald-200/40 font-bold transition-all cursor-pointer"
                          >
                            Ansteuern
                          </button>
                        </div>
                      </div>
                    ))}
                </div>

                {cleaningNotify && (
                  <div className="mb-3 p-2 text-[10px] bg-emerald-100 border border-emerald-300 text-emerald-800 font-semibold rounded-lg text-center animate-pulse">
                    {cleaningNotify}
                  </div>
                )}

                <div className="text-[10px] bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center font-bold text-slate-500 flex justify-center items-center gap-1.5">
                  <span className="text-[#10B981]">●</span> MANUELL ANPASSBAR IM LIVE-SYSTEM-COCKPIT
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 8. Kundenstimmen-Section (Exactly 3 Testimonials, customized) */}
      <section id="referenzen" className="py-24 bg-[#ECFDF5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <span className="bg-white border border-emerald-200 text-emerald-800 text-xs font-extrabold tracking-widest px-3.5 py-1.5 rounded-full uppercase">
              ECHTE KUNDENSTIMMEN
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight mt-5">
              Was Vermieter über kwateraOS sagen
            </h2>
          </div>

          {/* Exactly 3 Testimonial Cards */}
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Testimonial 1 */}
            <div className="bg-white rounded-2xl p-7 border border-emerald-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="flex text-amber-500 mb-5">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-slate-700 italic text-sm leading-relaxed mb-6">
                  "kwateraOS hat meine tägliche Bürozeit radikal verkürzt. Anfragen über Immobilien- und Monteurportale und WhatsApp werden nun alle einheitlich an einem Ort gesammelt und als saubere Vorgänge vorstrukturiert. Ich verpasse absolut nichts mehr!"
                </p>
              </div>
              <div className="flex items-center gap-3.5 border-t border-slate-100 pt-5">
                <div className="w-11 h-11 rounded-full bg-emerald-50 text-[#10B981] font-display font-bold flex items-center justify-center border border-emerald-100 text-sm">
                  DY
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Dennis Y.</h4>
                  <p className="text-[11px] text-slate-500">Vermieter · <strong>Frankfurt</strong></p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white rounded-2xl p-7 border border-emerald-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="flex text-amber-500 mb-5">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-slate-700 italic text-sm leading-relaxed mb-6">
                  "Unser Team ist dank kwateraOS extrem ausgelastet. Früher haben wir Anfragen abends oft verpasst oder zu spät geantwortet, weil wir schon Feierabend hatten. kwateraOS generiert in solchen Fällen direkt Antworten für uns, sodass die Kunden sofort bedient sind."
                </p>
              </div>
              <div className="flex items-center gap-3.5 border-t border-slate-100 pt-5">
                <div className="w-11 h-11 rounded-full bg-emerald-50 text-[#10B981] font-display font-bold flex items-center justify-center border border-emerald-100 text-sm">
                  FL
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Franko L.</h4>
                  <p className="text-[11px] text-slate-500">Inhaber · <strong>Wolfsburg</strong></p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-white rounded-2xl p-7 border border-emerald-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="flex text-amber-500 mb-5">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-slate-700 italic text-sm leading-relaxed mb-6">
                  "Die automatische Rechnungsstellung und das Zusammenspiel mit dem iCal-Kalender sparen uns Stunden an Arbeit jede Woche. Die Software ist extrem zuverlässig und das Design für kwateraOS ist sehr übersichtlich gestaltet."
                </p>
              </div>
              <div className="flex items-center gap-3.5 border-t border-slate-100 pt-5">
                <div className="w-11 h-11 rounded-full bg-emerald-50 text-[#10B981] font-display font-bold flex items-center justify-center border border-emerald-100 text-sm">
                  CK
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Carola K.</h4>
                  <p className="text-[11px] text-slate-500">Objektleiterin · <strong>Stuttgart</strong></p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 9. Preistabelle with adjustments */}
      <section id="preise" className="py-24 bg-slate-50 border-t border-b border-slate-200/60 text-slate-800 font-sans relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="bg-[#10B981]/15 text-[#0F9F70] text-xs font-bold tracking-wider px-3.5 py-1.5 rounded-full uppercase border border-[#10B981]/20">
              TRANSPARENTE PREISE
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-4 mb-4 text-slate-900">
              Passend für jeden Anbieter – vom Einsteiger bis zum Profi
            </h2>
            <p className="text-slate-600">
              Keine versteckten Kosten. Monatlich kündbar. Keine Bindung.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-center max-w-6xl mx-auto">
            
            {/* Plan 1: Starter */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
              <h3 className="font-display font-bold text-xl text-slate-900 mb-1.5">STARTER</h3>
              <p className="text-slate-500 text-xs mb-6">Ideal für kleine Vermieter mit bis zu 5 Unterkünften</p>
              
              <div className="flex items-baseline gap-1 mb-8 border-b border-slate-200 pb-6">
                <span className="text-4xl font-extrabold text-slate-900">49 €</span>
                <span className="text-slate-500 text-xs font-semibold">/ Monat</span>
              </div>

              <ul className="space-y-3.5 mb-8 text-xs">
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Bis zu 5 Unterkünfte einpflegen
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Belegungskalender inklusive
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Automatisches Rechnungswesen
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> WhatsApp-Anbindung (ohne SMS)
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Team-Zugänge: 3 User inklusive
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Portalsysteme E-Mail & iCal-Sync
                </li>
              </ul>

              <button onClick={() => alert('Vielen Dank für Ihr Vertrauen! Das Testsystem wird gestartet.')} className="w-full bg-transparent hover:bg-[#10B981] hover:text-white text-[#10B981] border-2 border-[#10B981]/60 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer">
                14 Tage kostenlos testen
              </button>
            </div>

            {/* Plan 2: Professional */}
            <div className="bg-white text-slate-900 border-2 border-[#10B981] rounded-2xl p-8 lg:p-10 transform lg:scale-105 shadow-xl relative">
              <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-[#10B981] text-white text-[8.5px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full flex items-center justify-center gap-1 shadow-md">
                <Star size={10} fill="currentColor" /> BELIEBTESTE WAHL
              </div>

              <h3 className="font-display font-bold text-2xl text-slate-900 mb-1.5">PROFESSIONAL</h3>
              <p className="text-slate-500 text-xs mb-6">Für wachsende Agenturen und mittlere Anbieter</p>
              
              <div className="flex items-baseline gap-1 mb-8 border-b border-slate-100 pb-6">
                <span className="text-4xl font-extrabold text-slate-900">249 €</span>
                <span className="text-slate-500 text-xs font-semibold">/ Monat</span>
              </div>

              <p className="text-[10px] text-emerald-800 font-extrabold mb-3 bg-emerald-50 p-2 rounded border border-emerald-200 uppercase tracking-wider">
                Bis 15 Unterkünfte gewährt. Jede weitere Unterkunft +5 € / Monat.
              </p>

              <ul className="space-y-3.5 mb-8 text-xs">
                <li className="flex items-center gap-2 text-slate-800 font-medium font-sans">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Alles aus Starter inklusive
                </li>
                <li className="flex items-center gap-2 text-slate-800 font-medium font-sans">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Bis zu 15 Unterkünfte inklusive
                </li>
                <li className="flex items-center gap-2 text-slate-800 font-medium font-sans">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> WhatsApp Vollautomatisierung
                </li>
                <li className="flex items-center gap-2 text-slate-800 font-medium font-sans">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Mehrsprachiger Support (57 Sprachen)
                </li>
                <li className="flex items-center gap-2 text-slate-800 font-medium font-sans">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Erweitertes, automatisiertes Mahnwesen
                </li>
                <li className="flex items-center gap-2 text-slate-800 font-medium font-sans">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Unbegrenzte iCal Synchronisierung
                </li>
              </ul>

              <button onClick={() => alert('Vielen Dank für Ihre Professional-Anmeldung! Onboarding-Call wird vorbereitet.')} className="w-full bg-[#10B981] hover:bg-[#059669] text-white py-3 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer">
                14 Tage kostenlos testen
              </button>
            </div>

            {/* Plan 3: Enterprise */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
              <h3 className="font-display font-bold text-xl text-slate-900 mb-1.5">ENTERPRISE</h3>
              <p className="text-slate-500 text-xs mb-6 font-medium">Für große Akteure & Betreibergesellschaften</p>
              
              <div className="flex items-baseline gap-1 mb-8 border-b border-slate-200 pb-6">
                <span className="text-3xl font-extrabold text-slate-900">Individuell</span>
              </div>

              <ul className="space-y-3.5 mb-8 text-xs">
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Alles aus Professional inklusive
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Anbindung Telefonie & KI-Rufannahme
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Vollständige API-Integration
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Eigener kwateraOS Account Manager
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> Unbegrenzte User-Zugänge
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 size={16} className="text-[#10B981] shrink-0" /> SLA & On-Premise Datenoptionen
                </li>
              </ul>

              <button onClick={() => alert('Enterprise Kontaktaufnahme gestartet. Ein Mitarbeiter meldet sich zeitnah.')} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer">
                Angebot anfragen
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* 10. FAQ-Section */}
      <section id="faq" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight text-slate-900 mb-4">
              Häufig gestellte Fragen
            </h2>
            <p className="text-slate-500">Schnelle Antworten auf die wichtigsten Fragen zur Nutzung von kwateraOS.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              { q: "Wie schnell ist kwateraOS einsatzbereit?", a: "Nach einem kurzen Onboarding-Call (ca. 30 Minuten), bei dem wir gemeinsam Ihre Unterkünfte anlegen und iCal-Plattformen verknüpfen, ist das PMS-System innerhalb von 1 bis 2 Tagen vollständig aktiv." },
              { q: "Muss ich Verträge mit Mindestlaufzeit unterzeichnen?", a: "Nein. Bei kwateraOS bleiben Sie vollkommen ungebunden. Unsere Tarife sind ohne Mindestlaufzeit monatlich kündbar." },
              { q: "Funktioniert kwateraOS auch mit kwatera24.com?", a: "Ja, kwateraOS ist direkt mit kwatera24.com verknüpft. Belegungsdaten und Buchungen werden vollkommen automatisiert synchronisiert." },
              { q: "Wie werden meine sensiblen Belegungsdaten geschützt?", a: "Wir hosten kwateraOS absolut DSGVO-konform auf sicheren, modernen Servern innerhalb der Bundesrepublik Deutschland. Ihre Daten sind durchgängig SSL-verschlüsselt." },
              { q: "Was passiert, wenn kwateraOS eine Anfrage nicht versteht?", a: "Sollte kwateraOS Mia eine Anfrage nicht eindeutig parsen können, markiert das System den Beleg als 'Manuell zu prüfen' und sendet Ihnen eine umgehende Benachrichtigung." },
              { q: "Kann ich kwateraOS unverbindlich testen?", a: "Natürlich. Sie können das PMS-Vollwertsystem 14 Tage lang ohne Risiko gratis testen. Es wird keine Kreditkarte für die Verifizierung benötigt." }
            ].map((faq, idx) => (
              <div key={idx} className="p-6 border border-slate-200/80 rounded-xl bg-slate-50/50 hover:border-[#10B981] hover:bg-white transition-all duration-350 font-sans">
                <h4 className="font-extrabold text-sm text-slate-900 mb-2">{faq.q}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 11. Finaler Call-to-Action Block */}
      <section className="py-24 bg-slate-100 text-slate-800 border-t border-b border-slate-200 relative overflow-hidden font-sans">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000003_1px,transparent_1px),linear-gradient(to_bottom,#00000003_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        <div className="max-w-3xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold tracking-tight mb-6 text-slate-900">
            Bereit, Ihre Vermietung zu automatisieren?
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-normal mb-10 leading-relaxed max-w-2xl mx-auto">
            Starten Sie noch heute kostenlos. Kein Risiko, keine Bindung – und bereits im ersten Monat spürbare Entlastung für Ihren Betrieb.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-6">
            <button onClick={() => scrollToSection('preise')} className="bg-[#10B981] hover:bg-[#059669] text-white text-sm font-bold py-4 px-10 rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer">
              Jetzt kostenlos starten
            </button>
            <button onClick={() => scrollToSection('live-playground')} className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold py-4 px-10 rounded-xl transition-all cursor-pointer shadow-xs">
              Demo vereinbaren
            </button>
          </div>
          <p className="text-xs font-bold text-slate-500">
            14 Tage kostenlos · Keine Kreditkarte · Jederzeit kündbar
          </p>
        </div>
      </section>

      {/* 12. Footer */}
      <footer className="bg-slate-50 text-slate-600 py-16 border-t border-slate-200 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid md:grid-cols-3 gap-10 items-start pb-10 border-b border-slate-200 mb-10">
            
            {/* Startup Brand Info */}
            <div>
              <div className="font-display font-extrabold text-2xl text-slate-900 mb-2 tracking-tight">
                kwateraOS
              </div>
              <p className="text-xs text-slate-550 leading-relaxed max-w-xs mb-4">
                Berliner Startup - Waldeyerstraße 6, 10247 Berlin. kwateraOS ist ein PMS System für Monteurzimmervermieter. Genutzt von über 100 Wohnungen deutschlandweit.
              </p>
              <span className="text-[10px] text-[#0F9F70] font-extrabold uppercase bg-[#10B981]/10 px-2.5 py-1.5 rounded">
                by kwatera24.com
              </span>
            </div>

            {/* Quick links block */}
            <div className="flex flex-col gap-2.5 text-xs">
              <span className="text-slate-800 font-extrabold tracking-widest text-[10px] uppercase mb-1">Navigation</span>
              <button onClick={() => scrollToSection('funktionen')} className="hover:text-slate-900 text-left transition-colors cursor-pointer text-slate-600 font-medium">Funktionen</button>
              <button onClick={() => scrollToSection('live-playground')} className="hover:text-slate-900 text-left transition-colors cursor-pointer text-slate-600 font-medium font-sans">Live Simulation</button>
              <button onClick={() => scrollToSection('how-to-communicate')} className="hover:text-slate-900 text-left transition-colors cursor-pointer text-slate-600 font-medium font-sans">Mia Assistent</button>
              <button onClick={() => scrollToSection('preise')} className="hover:text-slate-900 text-left transition-colors cursor-pointer text-slate-600 font-medium font-sans">Gebührentabelle</button>
            </div>

            {/* Legal Links block */}
            <div className="flex flex-col gap-2.5 text-xs">
              <span className="text-slate-800 font-extrabold tracking-widest text-[10px] uppercase mb-1">Rechtliches</span>
              <a href="#" onClick={(e) => {e.preventDefault(); alert('kwateraOS Impressum: kwatera24, Waldeyerstraße 6, 10247 Berlin');}} className="hover:text-slate-900 transition-colors text-slate-600 font-medium">Impressum</a>
              <a href="#" onClick={(e) => {e.preventDefault(); alert('kwateraOS Datenschutz-Bestimmungen nach DSGVO.');}} className="hover:text-[#10B981] transition-colors text-slate-600 font-medium">Datenschutz</a>
              <a href="#" onClick={(e) => {e.preventDefault(); alert('Es gelten unsere Allgemeinen Geschäftsbedingungen (AGB) für gewerbliche Beherbergungen.');}} className="hover:text-[#10B981] transition-colors text-slate-600 font-medium font-sans">AGB</a>
              <a href="#" onClick={(e) => {e.preventDefault(); alert('E-Mail Kontakt: support@kwatera24.com');}} className="hover:text-slate-900 transition-colors text-slate-600 font-medium">Kontakt</a>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-slate-550 gap-4">
            <div>
              © 2025 kwatera24. Alle Rechte vorbehalten.
            </div>
            <div className="flex gap-4">
              <span>Made with love for landlords</span>
              <span>100% DSGVO-Sicher</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
