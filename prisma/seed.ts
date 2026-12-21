import { PrismaClient } from "@prisma/client";
import { courseLessons } from "../src/lib/course-content";
import { foundingCourse } from "../src/lib/course";
import { loadLocalEnv } from "../scripts/load-env";

loadLocalEnv();

const db = new PrismaClient();

async function main() {
  const course = await db.course.upsert({
    where: { slug: foundingCourse.slug },
    create: {
      code: foundingCourse.code,
      slug: foundingCourse.slug,
      title: foundingCourse.title,
      subtitle: foundingCourse.subtitle,
      description: foundingCourse.description,
      priceKobo: foundingCourse.priceNaira * 100,
      currency: "NGN",
      accessDays: foundingCourse.accessDays,
      estimatedMinutes: foundingCourse.estimatedMinutes,
      passMark: 70,
      isPublished: true,
    },
    update: {
      code: foundingCourse.code,
      title: foundingCourse.title,
      subtitle: foundingCourse.subtitle,
      description: foundingCourse.description,
      priceKobo: foundingCourse.priceNaira * 100,
      accessDays: foundingCourse.accessDays,
      estimatedMinutes: foundingCourse.estimatedMinutes,
      passMark: 70,
      isPublished: true,
    },
  });

  for (const lesson of courseLessons) {
    const data = {
      title: lesson.title,
      summary: lesson.summary,
      content: JSON.stringify(lesson.content),
      position: lesson.position,
      durationMins: lesson.durationMins,
      isPublished: true,
    };
    await db.lesson.upsert({
      where: { courseId_slug: { courseId: course.id, slug: lesson.slug } },
      create: { courseId: course.id, slug: lesson.slug, ...data },
      update: data,
    });
  }

  const lessonCount = await db.lesson.count({ where: { courseId: course.id } });
  console.log(`Seeded course ${course.code} (${course.slug}) with ${lessonCount} lessons.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
