import { Heart, Instagram, Youtube, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

export const Footer = () => {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="bg-foreground text-primary-foreground py-16">
      <div className="vetforce-container">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <h3 className="text-2xl font-bold mb-4">VetForce Academy</h3>
            <p className="text-primary-foreground/70 mb-4 max-w-md">
              A academia gamificada de cinotecnia que transforma tutores em condutores 
              conscientes, usando ciência e reforço positivo.
            </p>
            <div className="flex items-center gap-4">
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>
              <a 
                href="https://wa.me/5521999999999" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Plataforma</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li>
                <button 
                  onClick={() => scrollToSection("trilhas")} 
                  className="hover:text-primary-foreground transition-colors"
                >
                  Trilhas
                </button>
              </li>
              <li>
                <button 
                  onClick={() => scrollToSection("certificacoes")} 
                  className="hover:text-primary-foreground transition-colors"
                >
                  Certificações
                </button>
              </li>
              <li>
                <button 
                  onClick={() => scrollToSection("planos")} 
                  className="hover:text-primary-foreground transition-colors"
                >
                  Planos
                </button>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary-foreground transition-colors">
                  Entrar
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Institucional</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li>
                <Link to="/register" className="hover:text-primary-foreground transition-colors">
                  Criar conta
                </Link>
              </li>
              <li>
                <span className="text-primary-foreground/50 cursor-not-allowed" title="Em breve">
                  Termos de uso
                </span>
              </li>
              <li>
                <span className="text-primary-foreground/50 cursor-not-allowed" title="Em breve">
                  Privacidade
                </span>
              </li>
              <li>
                <Link to="/login" className="hover:text-primary-foreground transition-colors">
                  Suporte
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="border-t border-primary-foreground/10 pt-8">
          <p className="text-xs text-primary-foreground/50 mb-4">
            <strong>Disclaimer:</strong> VetForce Academy oferece conteúdo educativo sobre cinotecnia e comportamento canino. 
            Não substitui consulta veterinária ou acompanhamento profissional presencial. 
            Em casos de problemas comportamentais graves, agressividade ou questões de saúde, 
            procure sempre um profissional qualificado.
          </p>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-primary-foreground/50">
            <p>© 2025 VetForce Academy. Todos os direitos reservados.</p>
            <p className="flex items-center gap-1">
              Feito com <Heart className="w-4 h-4 text-destructive fill-destructive" /> para tutores e seus cães
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
