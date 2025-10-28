import educationHeroRouter from "./cms/education/educationHero.routes.js";
import countRouter from "./cms/home/counter.routes.js";
import driveUsRouter from "./cms/home/driveUs.routes.js";
import heroRouter from "./cms/home/hero.routes.js";
import messageRouter from "./cms/home/message.routes.js";
import missionRouter from "./cms/home/mission.routes.js";
import peekRouter from "./cms/home/peek.routes.js";
import peekSectionRouter from "./cms/home/peekSection.routes.js";
import publicationRouters from "./cms/home/publication.routes.js";
import publicationRouter from "./cms/home/publicationSection.routes.js";
import settleRouter from "./cms/home/settle.routes.js";
import sponsorSectionRouter from "./cms/home/sponsorImages.routes.js";
import testimonialRouter from "./cms/home/testimonials.routes.js";
import testimonialsRouoter from "./cms/home/testimonialsSection.routes.js";
import weAreBestProblemRouter from "./cms/home/weAreBestProblem.routes.js";
import weAreBestSectionRouter from "./cms/home/weAreBestSection.routes.js";
import weAreBestSolutionRouter from "./cms/home/weAreBestSolution.routes.js";
import whyChooseUsWithoutusRouter from "./cms/home/whyChooseUsWithOutUs.routes.js";
import whyChooseUsWithusRouter from "./cms/home/whyChooseUsWithUs.routes.js";
import workingStepRouter from "./cms/home/workingStep.routes.js";

import LearningFocusRouters from "./cms/education/learningFoucsSection.routes.js";
import roleRoute from "./operations/role.route.js";
import userProfileRoute from "./operations/profile.routes.js";
import LearningRouters from "./cms/education/learningFocus.routes.js";
import educationPartnerRouters from "./cms/education/educationPartner.routes.js";
import storyRouters from "./cms/education/story.routes.js";
import footerRouters from "./cms/footer/footer.routes.js";
import footerSocialRouters from "./cms/footer/social.routes.js";
import footerCopyRightsRouters from "./cms/footer/copyRights.routes.js";
import continueEducationRouter from "./cms/pricing/continueEducation.routes.js";
import postContinueEducationRouter from "./cms/pricing/postContinueEducation.routes.js";
import whyChooseUsSectionRouter from "./cms/home/whyChooseUsSection.routes.js";
import courseRouter from "./course/course.routes.js";
import jobRoute from "./operations//job.routes.js";
import criteriaRoute from "./operations//criteria.routes.js";
import centerPartnerRoute from "./operations//centerPartner.route.js";
import metaDataRouter from "./cms/home/metaData.routes.js";
import helpRouter from "./cms/home/help.routes.js";
import examQuestionRouter from "./examQuestion/examQuestion.route.js";
import surveyRouter from "./survey/survey.route.js";
import reviewRouter from "./review/review.route.js";
import articleRoute from "./operations/article.route.js";
import userRoute from "./operations/user.routes.js";
import speecheceuHeroRouter from "./cms/speecheceu/speecheceuHero.routes.js";
import speecheceuWhatWeDoSectionRouter from "./cms/speecheceu/speecheceuWhatWeDoSection.routes.js";
import whatWeDoRouter from "./cms/speecheceu/whatWeDo.routes.js";
import storiesRouter from "./cms/speecheceu/stories.routes.js";
import pressRouter from "./cms/speecheceu/press.routes.js";
import industryEventRouter from "./cms/speecheceu/industryEvent.routes.js";
import magnoliaRouter from "./cms/speecheceu/magnolia.routes.js";
import courseShopRouter from "./cms/speecheceu/courseShop.routes.js";
import aboutRouter from "./cms/speecheceu/about.routes.js";
import authRoutes from "./operations/auth.routes.js";
import faqRouter from "./faq/faq.routes.js";
import disclaimerRouter from "./cms/disclaimer/disclaimer.routes.js";
import dummyReviewRoutes from "./operations/dummy-review.routes.js";

export const mountRoutes = (app) => {
  // =========================< Operations Routes >=========================>
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/role", roleRoute);
  app.use("/api/v1/user/profile", userProfileRoute);
  app.use("/api/v1/job", jobRoute);
  app.use("/api/v1/criteria", criteriaRoute);
  app.use("/api/v1/center-partner", centerPartnerRoute);
  app.use("/api/v1/article", articleRoute);
  app.use("/api/v1/users", userRoute);
  app.use("/api/v1/dummy-reviews", dummyReviewRoutes);
  //   app.use("/api/user", manageUsersRouter);

  // =========================< CMS Routes >=========================>

  // ==============< META DATA >==================>
  app.use("/api/v1/meta-data", metaDataRouter);

  app.use("/api/v1/count", countRouter);
  app.use("/api/v1/we-are-best", weAreBestSectionRouter);
  app.use("/api/v1/we-are-best/problem", weAreBestProblemRouter);
  app.use("/api/v1/we-are-best/solution", weAreBestSolutionRouter);
  // Why Choose Us
  app.use("/api/v1/why-choose-us", whyChooseUsSectionRouter);
  app.use("/api/v1/why-choose-us/with-us", whyChooseUsWithusRouter);
  app.use("/api/v1/why-choose-us/without-us", whyChooseUsWithoutusRouter);
  // app.use("/api/v1/why-choose-us-section", whyChooseUsSectionRouter);

  // Testimonials Section
  app.use("/api/v1/testimonial-section", testimonialsRouoter);
  app.use("/api/v1/testimonial", testimonialRouter);
  app.use("/api/v1/drive-us", driveUsRouter);
  app.use("/api/v1/mission", missionRouter);
  app.use("/api/v1/peek-section", peekSectionRouter);
  app.use("/api/v1/peek", peekRouter);
  app.use("/api/v1/settle", settleRouter);

  // PUBLICATIONS
  app.use("/api/v1/publication-section", publicationRouter);
  app.use("/api/v1/publication", publicationRouters);

  app.use("/api/v1/working-step", workingStepRouter);
  app.use("/api/v1/sponsor-section", sponsorSectionRouter);
  app.use("/api/v1/hero-section", heroRouter);
  app.use("/api/v1/message", messageRouter);
  app.use("/api/v1/help-section", helpRouter);

  // Education Page
  app.use("/api/v1/education-hero-section", educationHeroRouter);
  app.use("/api/v1/learning-focus-section", LearningFocusRouters);
  app.use("/api/v1/learning-focus", LearningRouters);
  app.use("/api/v1/education-partner", educationPartnerRouters);
  app.use("/api/v1/story", storyRouters);

  // Footer Section Start
  app.use("/api/v1/footer", footerRouters);
  app.use("/api/v1/footer-social", footerSocialRouters);
  app.use("/api/v1/footer-copy-rights", footerCopyRightsRouters);

  // === Pricing Page ====
  // Continue Education
  app.use("/api/v1/continue-education", continueEducationRouter);
  app.use("/api/v1/post-continue-education", postContinueEducationRouter);

  app.use("/api/v1/course", courseRouter);
  app.use("/api/v1/review", reviewRouter);
  app.use("/api/v1/exam-question", examQuestionRouter);
  app.use("/api/v1/survey", surveyRouter);

  // Speecheceu
  app.use("/api/v1/speecheceu", speecheceuHeroRouter);
  app.use(
    "/api/v1/speecheceu-what-we-do-section",
    speecheceuWhatWeDoSectionRouter
  );
};
