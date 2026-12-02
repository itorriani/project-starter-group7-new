
export interface TargetOption {
  host: string;
  port: number;
}

export class LoadBalancer {
  targets: TargetOption[];
  nextTarget: number = 0;

  constructor(targets: TargetOption[]) {
    this.targets = targets;
  }

  chooseTarget(): TargetOption {
    const chosen = this.targets[this.nextTarget];
    this.nextTarget = (this.nextTarget + 1) % this.targets.length;
    return chosen;
  }
}
