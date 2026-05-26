from app.models.schemas import Opportunity


def generate_turkish_report(opportunities: list[Opportunity], market_regime: str) -> str:
    top = opportunities[:5]
    lines = [
        "# NU Trade Search Gunluk Rapor",
        "",
        "## 1. Executive Summary",
        f"Bugunku tarama {len(opportunities)} nitelikli aday uretmistir. Bu rapor karar destek amaclidir; otomatik islem veya finansal tavsiye degildir.",
        "",
        "## 2. Market Regime",
        f"Piyasa rejimi: **{market_regime}**. Yeni pozisyonlar icin endeks teyidi ve risk seviyesi manuel kontrol edilmelidir.",
        "",
        "## 3. Top 5 Trade Opportunities",
    ]
    if not top:
        lines.append("Bugun minimum skorlari gecen aday bulunamadi.")
    for item in top:
        lines.extend(
            [
                "",
                f"### {item.ticker} - {item.company_name}",
                f"Trade Type: {item.trade_type}",
                f"Opportunity Score: {item.opportunity_score}/100",
                f"Technical Score: {item.technical_score}/10",
                f"Confidence: {item.confidence}",
                "Timeframe: 2-6 hafta",
                "",
                "Why Now:",
                *[f"- {reason}" for reason in item.why_this_appeared[:5]],
                "",
                "Suggested Stock Trade:",
                f"Entry Zone: {item.entry_zone}",
                f"Stop: ${item.stop_level}",
                f"Target 1: ${item.target_1}",
                f"Target 2: ${item.target_2}",
                f"Risk/Reward: 1:{item.risk_reward_ratio}",
                "",
                "Suggested Option:",
                f"{item.suggested_option_structure or 'Opsiyon yapisi Phase 2 taramasinda detaylandirilacak.'}",
                "",
                "What Can Go Wrong:",
                *[f"- {risk}" for risk in item.what_can_go_wrong],
                f"- {item.earnings_warning}" if item.earnings_warning else "- Earnings riski manuel kontrol edilmeli.",
                "",
                "Verdict:",
                f"{item.final_verdict}. Giris bolgesi ve stop seviyesi bozulursa fikir gecersiz sayilmali.",
            ]
        )
    lines.extend(
        [
            "",
            "## 4. Best Swing Long Setups",
            ", ".join([item.ticker for item in opportunities if "Swing Long" in item.categories][:10]) or "Yok.",
            "",
            "## 5. Best Put/Short Setups",
            "Phase 1 henuz bearish short/put taramasini genisletmedi.",
            "",
            "## 6. Best Call Option Candidates",
            ", ".join([item.ticker for item in opportunities if "Call Option Candidate" in item.categories][:10]) or "Yok.",
            "",
            "## 7. Best Cash-Secured Put Candidates",
            "Phase 2 opsiyon zinciri analizi ile eklenecek.",
            "",
            "## 8. High-Risk / Avoid List",
            "Skor veya risk/odul esigini gecmeyen hisseler sonuc listesinden filtrelendi.",
            "",
            "## 9. Earnings Risk Watch",
            "Kazanc tarihleri Phase 3 veri modulu ile otomatik isaretlenecek. Simdilik adaylarda manuel kontrol gerekli.",
            "",
            "## 10. Insider/News Highlights",
            "Haber ve insider modulleri Phase 3 kapsaminda eklenecek.",
            "",
            "## 11. Final Action List",
            "Sadece giris bolgesine gelen ve stop mantigi bozulmayan adaylari manuel olarak incele.",
        ]
    )
    return "\n".join(lines)
