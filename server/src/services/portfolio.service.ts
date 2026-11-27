import { PortfolioData } from "../models/portfolio.model";
import { readDb, writeDb } from "../utils/jsonDb";

export const portfolioService = {
  getPortfolio: (): PortfolioData => {
    const db = readDb();
    return db.portfolio;
  },

  updatePortfolio: (data: Partial<PortfolioData>): PortfolioData => {
    const db = readDb();
    db.portfolio = {
      ...db.portfolio,
      ...data,
      hero: { ...db.portfolio.hero, ...(data.hero || {}) },
      about: { ...db.portfolio.about, ...(data.about || {}) },
    };
    writeDb(db);
    return db.portfolio;
  },
};
