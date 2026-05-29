def generate_ats_score(
    matched_skills,
    total_skills
):

    if total_skills == 0:
        return 0

    score = int(
        (matched_skills / total_skills)
        * 100
    )

    return score