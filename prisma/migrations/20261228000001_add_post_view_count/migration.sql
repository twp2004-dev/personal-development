-- 文章阅读量：每次打开已发布文章详情页自增 1
ALTER TABLE "Post" ADD COLUMN "viewCount" INTEGER NOT NULL DEFAULT 0;
