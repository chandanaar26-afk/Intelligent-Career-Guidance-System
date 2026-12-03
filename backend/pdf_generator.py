"""
Intelligent Career Guidance System - Career Guidance PDF Report Generator
Generates a structured, professional, downloadable PDF report using ReportLab.
Includes profile summary, assessment results, ML recommendations, skill gaps,
roadmap milestones, and required ethical model disclaimers.
"""

import io
from datetime import datetime, timezone
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
    KeepTogether
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

PRIMARY_COLOR = colors.HexColor("#0B2545")    # Navy blue
SECONDARY_COLOR = colors.HexColor("#134074")  # Deep blue
ACCENT_COLOR = colors.HexColor("#007E8A")     # Teal
TEXT_DARK = colors.HexColor("#1D2D44")
TEXT_MUTED = colors.HexColor("#4B5563")
BG_LIGHT = colors.HexColor("#F0F4F8")
BORDER_COLOR = colors.HexColor("#CBD5E1")

def generate_career_pdf(student_data, profile_data, assessment_data, recommendations_data, skill_gap_data, roadmap_data):
    """
    Constructs a styled PDF document in memory and returns bytes.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=24,
        textColor=PRIMARY_COLOR,
        alignment=TA_LEFT
    )
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=10,
        leading=14,
        textColor=ACCENT_COLOR,
        alignment=TA_LEFT
    )
    h2_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=12,
        leading=16,
        textColor=SECONDARY_COLOR,
        spaceBefore=10,
        spaceAfter=6
    )
    body_style = ParagraphStyle(
        "DocBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=TEXT_DARK
    )
    body_bold = ParagraphStyle(
        "DocBodyBold",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=12,
        textColor=TEXT_DARK
    )
    muted_style = ParagraphStyle(
        "DocMuted",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8,
        leading=11,
        textColor=TEXT_MUTED
    )
    disclaimer_style = ParagraphStyle(
        "DisclaimerText",
        parent=styles["Normal"],
        fontName="Helvetica-Oblique",
        fontSize=7.5,
        leading=10,
        textColor=colors.HexColor("#64748B")
    )

    story = []

    # 1. Header Banner
    header_table_data = [
        [
            Paragraph("<b>CAREERGUIDE</b> | Intelligent Career Guidance System", subtitle_style),
            Paragraph(f"Date: {datetime.now(timezone.utc).strftime('%B %d, %Y')}", ParagraphStyle("RightDate", parent=muted_style, alignment=TA_RIGHT))
        ],
        [
            Paragraph("Comprehensive Career Guidance & Pathway Report", title_style),
            Paragraph("Confidential & Academic Record", ParagraphStyle("RightBadge", parent=subtitle_style, alignment=TA_RIGHT))
        ]
    ]
    header_table = Table(header_table_data, colWidths=[380, 150])
    header_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", thickness=1.5, color=ACCENT_COLOR, spaceAfter=12))

    # 2. Student Profile Summary
    student_name = (student_data or {}).get("full_name", "Student")
    student_email = (student_data or {}).get("email", "N/A")
    user_cat = (profile_data or {}).get("user_category") or (student_data or {}).get("user_category") or "School"
    education = (profile_data or {}).get("education") or "Not Specified"
    occupation = (profile_data or {}).get("current_occupation") or "Student / Candidate"
    perf = (profile_data or {}).get("academic_performance")
    perf_str = f"{perf}%" if perf is not None else "Not Provided / N/A"

    cat_display = {
        "school": "School Student (Class 10/12)",
        "college": "College / Undergraduate Student",
        "graduate": "Recent Graduate",
        "professional": "Working Professional",
        "career_changer": "Career Changer / Adult Learner"
    }.get(user_cat.lower(), user_cat.title())

    story.append(Paragraph("1. Candidate Profile Summary", h2_style))
    profile_table_data = [
        [
            Paragraph("<b>Full Name:</b>", body_style), Paragraph(student_name, body_style),
            Paragraph("<b>User Category:</b>", body_style), Paragraph(cat_display, body_style)
        ],
        [
            Paragraph("<b>Email:</b>", body_style), Paragraph(student_email, body_style),
            Paragraph("<b>Education Level:</b>", body_style), Paragraph(str(education), body_style)
        ],
        [
            Paragraph("<b>Current Role:</b>", body_style), Paragraph(str(occupation), body_style),
            Paragraph("<b>Academic Metric:</b>", body_style), Paragraph(perf_str, body_style)
        ]
    ]
    p_table = Table(profile_table_data, colWidths=[80, 180, 100, 170])
    p_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BG_LIGHT),
        ("BOX", (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(p_table)
    story.append(Spacer(1, 10))

    # 3. Assessment & Model Inferences
    story.append(Paragraph("2. Assessment Evaluation & Cognitive Aptitude", h2_style))
    ml_meta = (recommendations_data or {}).get("ml_metadata", {})
    aptitude_idx = ml_meta.get("overall_aptitude_index", 50.0)
    top_drivers = ml_meta.get("top_drivers", [])
    driver_str = ", ".join([f"{d['dimension']} ({int(d['user_score'])}%)" for d in top_drivers]) if top_drivers else "Balanced profile across dimensions"

    eval_table_data = [
        [
            Paragraph("<b>Overall Aptitude Index:</b>", body_style),
            Paragraph(f"<b>{aptitude_idx} / 100</b>", body_bold),
            Paragraph("<b>Key Dimension Drivers:</b>", body_style),
            Paragraph(driver_str, body_style)
        ]
    ]
    eval_table = Table(eval_table_data, colWidths=[130, 80, 120, 200])
    eval_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.white),
        ("BOX", (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(eval_table)
    story.append(Spacer(1, 10))

    # 4. Top Recommended Careers
    story.append(Paragraph("3. Ranked Career Recommendations (AI/ML Evaluated)", h2_style))
    all_recs = (recommendations_data or {}).get("all_recommendations", [])[:4]
    
    rec_table_data = [
        [
            Paragraph("<b>Rank</b>", body_bold),
            Paragraph("<b>Career Pathway</b>", body_bold),
            Paragraph("<b>Category</b>", body_bold),
            Paragraph("<b>Suitability</b>", body_bold),
            Paragraph("<b>ML Prob</b>", body_bold),
            Paragraph("<b>Match Level</b>", body_bold)
        ]
    ]

    for idx, r in enumerate(all_recs, start=1):
        rec_table_data.append([
            Paragraph(f"#{idx}", body_style),
            Paragraph(f"<b>{r['title']}</b>", body_style),
            Paragraph(r["category"], muted_style),
            Paragraph(f"{r.get('suitability_score', r.get('match_percentage', 0))}%", body_bold),
            Paragraph(f"{r.get('ml_probability', 0.0):.3f}", body_style),
            Paragraph(r.get("match_level", "Good Match"), body_style)
        ])

    rec_table = Table(rec_table_data, colWidths=[35, 175, 120, 65, 55, 80])
    rec_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY_COLOR),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, BG_LIGHT]),
        ("BOX", (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(rec_table)
    story.append(Spacer(1, 10))

    # 5. Top Recommendation Deep Dive
    top_rec = (recommendations_data or {}).get("top_recommendation")
    if top_rec:
        story.append(Paragraph(f"4. Focus Pathway Analysis: {top_rec['title']}", h2_style))
        story.append(Paragraph(f"<b>Why Recommended:</b> {top_rec['why_recommended']}", body_style))
        story.append(Spacer(1, 4))
        story.append(Paragraph(f"<b>Immediate Next Step:</b> {top_rec.get('next_educational_step', 'N/A')}", body_style))
        story.append(Spacer(1, 4))
        story.append(Paragraph(f"<b>Prerequisites:</b> {top_rec.get('prerequisites_and_eligibility', 'N/A')}", muted_style))
        story.append(Spacer(1, 8))

    # 6. Skill Gap & Priority Competencies
    skills = (skill_gap_data or {}).get("skills_analysis", [])[:5]
    if skills:
        story.append(Paragraph("5. Competency & Skill Gap Benchmark", h2_style))
        skill_rows = [
            [
                Paragraph("<b>Required Skill</b>", body_bold),
                Paragraph("<b>Category</b>", body_bold),
                Paragraph("<b>Status</b>", body_bold),
                Paragraph("<b>Readiness</b>", body_bold)
            ]
        ]
        for s in skills:
            skill_rows.append([
                Paragraph(s["skill_name"], body_style),
                Paragraph(s.get("category", "Technical"), muted_style),
                Paragraph(s.get("status", "Recommended"), body_style),
                Paragraph(f"{s.get('readiness_percentage', 50)}%", body_style)
            ])
        s_table = Table(skill_rows, colWidths=[180, 120, 130, 100])
        s_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), SECONDARY_COLOR),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, BG_LIGHT]),
            ("BOX", (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, BORDER_COLOR),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]))
        story.append(s_table)
        story.append(Spacer(1, 10))

    # 7. Milestone Roadmap Summary
    stages = (roadmap_data or {}).get("stages", [])[:4]
    if stages:
        story.append(Paragraph("6. Structured Career Roadmap Milestones", h2_style))
        for stg in stages:
            stg_text = f"<b>Stage {stg['number']}: {stg['title']}</b> ({stg.get('duration', 'Ongoing')})<br/>{stg.get('description', '')}"
            story.append(Paragraph(stg_text, body_style))
            if stg.get("skills"):
                story.append(Paragraph(f"<i>Focus Skills:</i> {', '.join(stg['skills'])}", muted_style))
            story.append(Spacer(1, 4))

    # 8. Disclaimer & Limitations
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=0.5, color=BORDER_COLOR, spaceAfter=8))
    disclaimer_text = (
        "<b>SYSTEM NOTICE & ETHICAL LIMITATION OF AI PREDICTIONS:</b> This document is generated by the Intelligent "
        "Career Guidance System using multi-class Random Forest algorithms and domain competency benchmarks. "
        "Suitability percentages and probability scores reflect statistical alignment with curriculum patterns and "
        "assessment inputs. They do not represent guaranteed academic admission, job placement, or future salary outcomes. "
        "Longitudinal career success depends on diligence, personal interest, institutional prerequisites, and market conditions."
    )
    story.append(Paragraph(disclaimer_text, disclaimer_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph(
        "© 2026 Intelligent Career Guidance System • MCA Major Project • Autonomous Student Guidance",
        ParagraphStyle("FooterLine", parent=disclaimer_style, alignment=TA_CENTER)
    ))

    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer.getvalue()
