import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Queue } from "bullmq";
import IORedis from "ioredis";

@Injectable()
export class JobsService implements OnModuleDestroy {
  private connection: IORedis;
  private ingestionQueue: Queue;
  private enrichmentQueue: Queue;

  constructor(private readonly config: ConfigService) {
    const url = this.config.get<string>("REDIS_URL", "redis://localhost:6379");
    this.connection = new IORedis(url, { maxRetriesPerRequest: null });
    this.ingestionQueue = new Queue("garage-ingestion", { connection: this.connection });
    this.enrichmentQueue = new Queue("garage-enrichment", { connection: this.connection });
  }

  async enqueueIngestion(area: string, emirate: string) {
    await this.ingestionQueue.add("ingest-area", { area, emirate });
    return { queued: true };
  }

  async enqueueEnrichment(garageId: string) {
    await this.enrichmentQueue.add("enrich-garage", { garageId });
    return { queued: true };
  }

  async onModuleDestroy() {
    await this.ingestionQueue.close();
    await this.enrichmentQueue.close();
    await this.connection.quit();
  }
}
