/** Règles métier de Brévane, tirées des notes internes (tarifs, contrats, garanties, F-gas, contraintes du tribunal). */
export const RULES = `
Règles de l'entreprise (notes internes) :
- Tarif hors contrat 2026 : déplacement 79 € HT (Paris) / 69 € (Lyon) ; main d'œuvre 92 €/h (Paris) / 86 €/h (Lyon), par demi-heure entamée, 1 h minimum ; contrôle d'étanchéité 145 € (Paris) / 135 € (Lyon).
- Contrats : Essentiel (480 € + 60 €/machine, 1 préventive/an, MO et pièces facturées), Confort (890 € + 110 €/machine, 2 préventives, MO incluse, pièces facturées), Premium (1 450 € + 190 €/machine, 2 préventives, tout inclus). Déplacement toujours inclus sous contrat. Contrôle d'étanchéité inclus dans les 3.
- Revisite : déplacement jamais refacturé ; MO refacturée seulement hors contrat. Client absent hors contrat : paie le déplacement.
- Renouvellement : contrats depuis 2023 = reconduction expresse, le gestionnaire doit envoyer la proposition 1 mois avant la fin, sinon le contrat s'arrête.
- Facturation : un rapport non facturé 6 semaines après l'intervention n'est plus jamais facturé.
- Garanties : Polarys, Glacéo, Vulcane 24 mois ; Frigonord, Thermaline, Inoxa, Kalda 12 mois après mise en service. Demande sous 60 jours, sinon refus. Avoir = prix d'achat + 65 €. Exclus : consommables (familles FLUID, FILTR, JOINT, SONDE, THERM, CONTA, CONDO et références -UNI-).
- F-gas : t CO2 éq = charge_kg × PRG / 1000 (R404A 3922, R134a 1430, R452A 2140, R449A 1397, R290 3, R744 1). ≥ 5 t : contrôle tous les 12 mois ; ≥ 50 t : tous les 6 mois. Inclus sous contrat, sinon vendu au forfait.
- Kit camion défini en 2019 (stock_camions.quantite_cible_kit_2019), jamais révisé.
- Contraintes du tribunal : aucune embauche, aucun licenciement, pas d'investissement > 10 k€. Objectif : ~1 M€/an de mieux et de la trésorerie vite.
`;
