# AWS Section 5 — questions

## Question 001

__QUESTION__

What are the instance families? What does each mean (7)?
T2/T3, etc.
Hint "P" is an instance type family but not in this exam.

__ANSWER__

- R: applications that needs a lot of **[R]AM** – in-memory caches
- C: applications that needs good **[C]PU** – compute / databases
- M: applications that are balanced (think **“medium”**) – general / web app
- I: applications that need good local **I/O** (instance storage) – databases
- G: applications that need a **[G]PU** – video rendering / machine learning
- T2 / T3: **burstable** instances (up to a capacity)
- T2 / T3 - unlimited: **unlimited burst**

__QUESTION_END__

## Question 002

__QUESTION__

What are the three EC2 placement strategies? What advantages?

__ANSWER__

- Group Strategies:
  - Cluster—clusters instances into a low-latency group in a single Availability Zone
  - Spread—spreads instances across underlying hardware (max 7 instances per group per
    AZ) – critical applications
  - Partition—spreads instances across many different partitions (which rely on different sets
    of racks) within an AZ. Scales to 100s of EC2 instances per group (Hadoop, Cassandra,
    Kafka)

__QUESTION_END__

## Question 003

__QUESTION__

**EXAM** how to move an instance from one placement group to another?

__ANSWER__

- You can move an instance into or out of a placement group
  - Your first need to stop it
  - You then need to use the CLI (modify-instance-placement)
  - You can then start your instance

__QUESTION_END__

## Question 004

__QUESTION__

What are the various "Launch Types"(5)? What are the advantages of each?

__ANSWER__

- **On Demand** Instances: short workload, predictable pricing, reliable
- **Spot Instances**: short workloads, for cheap, can lose instances (not reliable)
- **Reserved**: (MINIMUM 1 year)
  - Reserved Instances: long workloads
  - **Convertible Reserved Instances**: long workloads with flexible instances
  - Highest to lowest discount: All Upfront payment, Partial Upfront payment, no Upfront
- **Dedicated Instances**: no other customers will share your hardware
- **Dedicated Hosts**: book an entire physical server, control instance placement
  - Great for software licenses that operate at the core, or CPU socket level
  - Can define host affinity so that instance reboots are kept on the same host

__QUESTION_END__

## Question 005

__QUESTION__

What are the EC2 Metrics (4)? What is one thing that is not a metric that you would expect? One metric is valid only for Instance Store instances?

__ANSWER__

- `CPU`: CPU Utilization + Credit Usage / Balance
- `Network`: Network In / Out
- `Status Check`:
  - Instance status = check the EC2 VM
  - System status = check the underlying hardware
- `Disk`: Read / Write for Ops / Bytes (**only for instance store** otherwise you get these metrics directly)

- RAM is NOT included in the AWS EC2 metrics (**EXAM**)

__QUESTION_END__

## Question 006

__QUESTION__

With instance recovery, what instance properties are restored?

__ANSWER__

- Recovery: Same Private, Public, Elastic IP, metadata, placement group

> I think AMI is missing from this list

__QUESTION_END__

## Question 007

__QUESTION__

HPC Data Transfer. What are the 2 main categories

__ANSWER__

- Direct Connect
- DataSync where we have to install the DataSync agents and they will help us move large amount of data between on-premise __NFS or SMB systems into S3, EFS or FSx for Windows__.

__QUESTION_END__

## Question 008

__QUESTION__

HPC Compute. What are the two factors to consider (one is really obvious)

__ANSWER__

- EC2 instances.
--  CPU Optimized (CPU optimized or GPU)
--  Spot Instance (Spot Instances or Spot Fleets) cost saving and Auto Scaling

- EC2 placement group of type _cluster_ (great to get the best network performance, so low latency, 10Gps for example). Everything is on the same rack.

__QUESTION_END__

## Question 009

__QUESTION__

What is "SR-IOV"

__ANSWER__

SR-IOV stands for Single Root I/O Virtualization.

It's a hardware-based virtualization technology that allows a single physical network interface card (NIC) to appear as multiple virtual NICs, allowing multiple EC2 instances to share the physical network hardware with improved performance and lower latency.

Probably not on the exam but good to know

__QUESTION_END__

## Question 010

__QUESTION__

HPC Compute and Networking.  This is less about transfer but more about network interfacing.

What are the two options and their advantages/limitations.

__EXAM__

__ANSWER__

- EC2 Enhanced Networking (SR-IOV)
-  Higher bandwidth, higher PPS (packet per second), lower latency
-  Option 1: Elastic Network Adapter (ENA) up to 100 Gbps __EXAM__
-  Option 2: Intel 82599 VF up to 10 Gbps – LEGACY

- Elastic Fabric Adapter (EFA)
-  Improved ENA for HPC, only works for Linux
-  Great for inter-node communications, tightly coupled workloads
-  Leverages Message Passing Interface (MPI) standard
-  Bypasses the underlying Linux OS to provide low-latency, reliable transport

__QUESTION_END__

## Question 011

__QUESTION__

So it is quite common in the exam that you will be asked to differentiate between an ENA, an EFA, or ENI.
What is ENA, EFA, ENI.  (Think HPC Network interface).

__ANSWER__

- ENI stands for Elastic Network Interface.
-  Standard EC2 Interface
- ENA - Elastic Network Adapter (ENA) up to 100 Gbps
-  Better performing
- EFA - Elastic Fabric Adapter (EFA)
-  Best performing

__QUESTION_END__

## Question 012

__QUESTION__

What are the storage options for HPC.  Kinda of a trick question as its not specific to HPC.

What is the best HPC option?

__ANSWER__

- Instance-attached storage:
 - EBS: scale up to 256,000 IOPS with io2 Block Express
 - Instance Store: scale to millions of IOPS, linked to EC2 instance, low latency

- Network storage:
 - Amazon S3: large blob, not a file system
 - Amazon EFS: scale IOPS based on total size, or use provisioned IOPS
 - Amazon FSx for Lustre:
 - HPC optimized distributed file system, millions of IOPS Backed by S3

__QUESTION_END__

## Question 013

__QUESTION__

What are the options for HPC Automation and Orchestration?

__ANSWER__

- AWS Batch
 - AWS Batch supports multi-node parallel jobs, which enables you to run single jobs that span multiple EC2 instances.
 - Easily schedule jobs and launch EC2 instances accordingly

- AWS ParallelCluster
 - Open source cluster management tool to deploy HPC on AWS
 - Configure with text files
 - Automate creation of __VPC, Subnet, cluster type and instance types__

__QUESTION_END__

## Question 014

__QUESTION__

What are the main aspects of HPC.

This is not likely an exam question but rather good overview/context for the other questions that may come up

__ANSWER__

- Data Management & Transfer (internode transfer/ec2 data share)
- Compute and Networking
- Storage
- Automation and Orchestration

__QUESTION_END__

## Question 015

__QUESTION__

What are the three (3) ASG - Dynamic Policy Types?

When how to use each? During business hours we know we need...?

__ANSWER__

Auto Scaling Groups – Dynamic Scaling Policies
- Target Tracking Scaling
 - Most simple and easy to set-up
 - Example: I want the average ASG CPU to stay at around 40%

- Simple / Step Scaling
 - When a CloudWatch alarm is triggered (example CPU > 70%), then add 2 units
 - When a CloudWatch alarm is triggered (example CPU < 30%), then remove 1

- Scheduled Actions
 - Anticipate a scaling based on known usage patterns
 - Example: increase the min capacity to 10 at 5 pm on Fridays

__QUESTION_END__

## Question 016

__QUESTION__

What is Predictive scaling and how/why is it reasonable safe?

__ANSWER__

- Predictive scaling: Continuously forecast load and schedule scaling ahead
 - Learn daily/ weekly cycles from history (min 24 hours, up to 14 days)
 - Start in forecast only mode: check the forecast before it scales
 - Pre-launch: instances start N minutes before the forecast (boot time)
 - Combine with target tracking for unexpected spikes

__QUESTION_END__

## Question 017

__QUESTION__

What are the two main types of Auto Scaling

__ANSWER__

Dynamic and Predictive

Dynamic is based on some metrics or schedule.  Where predictive looks at current/past behavior and forecast expected behavior.

__QUESTION_END__

## Question 018

__QUESTION__

AutoScaling
What are: 
- Lifecycle Hooks
- INstance scale-in protection
- how to upgrade AMI

__ANSWER__

- Spot Fleet support (mix on Spot and On-Demand instances)
- Lifecycle Hooks:
 - Perform actions before an instance is in service, or before it is terminated
 - Examples: cleanup, log extraction, special health checks

-Instance scale-in protection (whole ASG or one instance): never chosen for scale-in
 - eg: SQS worker protects itself during long jobs, then removes the protection
 - EC2 instances protection does NOT stop ASG scale in


- To upgrade an AMI, must update the launch configuration / template
 - Then terminate instances manually (CloudFormation can help)
 - Or use EC2 Instance Refresh for Auto Scaling

__QUESTION_END__

## Question 019

__QUESTION__

What are the 9 ASG processes?

__ANSWER__

Auto Scaling – Scaling Processes
- Launch: Add a new EC2 to the group, increasing the capacity
- Terminate: Removes an EC2 instance from the group, decreasing its capacity.
- HealthCheck: Checks the health of the instances
- ReplaceUnhealthy: Terminate unhealthy instances and re-create them
- AZRebalance: Balancer the number of EC2 instances across AZ
- AlarmNotification: Accept notification from CloudWatch
- ScheduledActions: Performs scheduled actions that you create.
- AddToLoadBalancer: Adds instances to the load balancer or target group
- InstanceRefresh: Perform an instance refresh
- We can suspend these processes!

__QUESTION_END__

## Question 020

__QUESTION__

What are the three options for updating ASG instances, the pros and cons?

Its likely the exam with give use case and you will have to choose which is best.

__ANSWER__

Option 1
Update the launch template (v1 -> v2) and increase capacity
new instances will have v2, older will have v1.
we can test the application and when done reduce capacity (I assume will take done v1, doubt it, may have to manually kill).  During the transition traffic goes to any v1 or v2

Option 2
Create a second target group, second ASG,  At the ALB level we can split between ASG/Target Group.  This allows for controlled traffic flow.  Verify at 10%, 50%, 100%..  It's nice because client only sees the one ALB


Option 3
Create second ALB, ASG.  Use R53, create weight record to send traffic to the different ALBs.  This requires clients to be well behaved, therefore we have need to migrate slowly.. risk that client's don't respect DNS/TTL.  This is good for improved testing.. We can test at the ALB, load testing etc.

__QUESTION_END__

## Question 021

__QUESTION__

What are the three options for updating ASG instances, the pros and cons?

Its likely the exam with give use case and you will have to choose which is best.

__ANSWER__

## **Option 1 – Update existing ASG (rolling capacity change)**

**Process:**

- Update Launch Template from v1 to v2.
- Increase desired capacity to launch new instances using v2.
- Both v1 and v2 instances run simultaneously.
- Test the new instances while both versions receive traffic.
- Once verified, terminate the old v1 instances and return capacity to normal.

**Pros**

- Simple and relatively inexpensive.
- No second ASG or ALB required.
- New instances can be tested before removing old ones.
- Can maintain availability during the transition.

**Cons**

- No inherent control over traffic distribution between v1 and v2.
- Both versions may receive production traffic immediately.
- Requires careful instance termination and capacity management.
- Application compatibility between versions may be necessary.

**Important:** Reducing desired capacity does not guarantee that ASG will terminate v1 instances first. You need an appropriate termination policy or instance refresh strategy.

## **Option 2 – Blue/Green using two ASGs and two Target Groups**

**Process:**

- Create a second ASG using Launch Template v2.
- Create a second Target Group and register the new ASG instances.
- Configure the ALB to forward traffic to both Target Groups.
- Adjust traffic weights (10%, 50%, 100%) as confidence increases.
- Once verified, remove the old ASG and Target Group.

**Pros**

- Controlled traffic distribution between old and new versions.
- Both versions use the same ALB endpoint.
- Easy to progressively migrate traffic.
- Straightforward rollback by shifting traffic back to the old Target Group.
- Independent scaling of each ASG.

**Cons**

- Additional infrastructure and cost during migration.
- More configuration and monitoring.
- ALB traffic weights do not necessarily guarantee exact percentages of individual requests or users.
- Requires application compatibility during the transition.

## **Option 3 – Blue/Green using two ALBs and Route 53 weighted records**

**Process:**

- Create a second ASG using Launch Template v2.
- Create a second ALB and register the new ASG.
- Configure Route 53 weighted records pointing to both ALBs.
- Gradually adjust DNS weights (10%, 50%, 100%).
- Once verified, remove the old infrastructure.

**Pros**

- Complete separation of old and new environments.
- Independent ALB configurations, listeners, rules and security settings.
- Excellent for testing, load testing and validating the new environment.
- Can test the new environment independently before directing production traffic.
- Rollback by changing DNS weights.

**Cons**

- Additional infrastructure and cost.
- DNS caching and client behavior make traffic distribution less predictable.
- DNS TTL does not guarantee that clients will honor the specified expiration.
- Rollback may be delayed by DNS caching.
- Clients may continue reaching the old ALB after the weight changes.

__QUESTION_END__

## Question 022

__QUESTION__

What happens when the Spot price exceeds your maximum bid price, and what grace period is provided?

__ANSWER__

AWS can reclaim the Spot Instance. You can choose to stop or terminate it, and AWS provides a two-minute grace period to shut down applications and save data.

__QUESTION_END__

## Question 023

__QUESTION__

What are the four Spot Fleet allocation strategies, and what is the primary advantage of each?

__ANSWER__

- Lowest Price: Selects the cheapest pool; best for short workloads and cost savings.
- Diversified: Distributes instances across pools; improves availability.
- Capacity Optimized: Selects pools with optimal available capacity.
- Price Capacity Optimized: Prioritizes pools with the best available capacity, then considers price; recommended for most workloads.

__QUESTION_END__

## Question 024

__QUESTION__

What is the main difference between a Spot Instance request and a Spot Fleet?

__ANSWER__

A Spot Instance request specifies the particular instance type and Availability Zone. A Spot Fleet allows multiple instance types and Availability Zones (launch pools) and automatically selects appropriate pools to meet capacity and pricing requirements.

__QUESTION_END__

## Question 025

__QUESTION__

In an ECS task, which networking mode provides each task with its own ENI, private IP address, and security group?

__ANSWER__

AWS VPC (awsvpc) networking mode.

__QUESTION_END__

## Question 026

__QUESTION__

What are the three IAM roles associated with ECS, and what is the primary responsibility of each?

__ANSWER__

- EC2 Instance Profile: Allows the ECS agent to register the EC2 instance with ECS and communicate with the ECS service.
- Task Execution Role: Used by ECS or Fargate to start tasks, pull images from ECR, send logs, and retrieve secrets.
- Task Role: Allows application code running inside the task to make AWS API calls, such as accessing S3 or DynamoDB.

__QUESTION_END__

## Question 027

__QUESTION__

For the AWS exam: If a question requires individual security groups for each ECS task, which networking mode should you choose, and why?

__EXAM__

__ANSWER__

AWS VPC (awsvpc) networking mode, because each task receives its own ENI and security group.

__QUESTION_END__

## Question 028

__QUESTION__

What is Amazon ECS Service Connect used for?

__ANSWER__

It allows ECS services to discover and communicate with each other reliably using short service names, without writing networking code.

__QUESTION_END__

## Question 029

__QUESTION__

What does the Envoy proxy do in Amazon ECS Service Connect?

__ANSWER__

It handles retries, timeouts, and outlier detection. Traffic metrics are available in Amazon CloudWatch.

__QUESTION_END__

## Question 030

__QUESTION__

What is the difference between ECS Service Connect and VPC Lattice?

__ANSWER__

ECS Service Connect connects ECS services. VPC Lattice supports service connectivity across mixed compute environments, including ECS, EKS, Lambda, and EC2.

__QUESTION_END__

## Question 031

__QUESTION__

What is Amazon ECR used for, and what are its two repository types? (think who can access them)

__ANSWER__

Amazon Elastic Container Registry stores and manages Docker images. It supports private and public repositories.

__QUESTION_END__

## Question 032

__QUESTION__

What is the difference between ECR basic scanning and enhanced scanning?

__ANSWER__

Basic scanning uses ECR's scanning service to identify common vulnerabilities. Enhanced scanning uses Amazon Inspector to identify operating system and programming language vulnerabilities, and supports continuous rescanning.

__QUESTION_END__

## Question 033

__QUESTION__

What is important to know about ECR cross-region and cross-account replication?

__ANSWER__

Only images pushed after the replication rule is created are replicated. Existing images must be re-pushed. Registry policies are not automatically copied.

__QUESTION_END__

## Question 034

__QUESTION__

How can a CodePipeline prevent deployment of container images with critical vulnerabilities?

__ANSWER__

After CodeBuild pushes an image to ECR, a pipeline step waits for the scan to complete and checks the findings through the ECR API. If critical or high-severity findings exist, the build fails and the pipeline stops.

__QUESTION_END__

## Question 035

__QUESTION__

How can multiple AWS accounts share a central ECR registry?

__ANSWER__

Create an ECR registry in a shared services account and configure a resource-based repository policy using the AWS:PrincipalOrgID condition to allow accounts in the organization to pull images.

__QUESTION_END__

## Question 036

__QUESTION__

What is the pattern for replication of ECR Imagine.  Specifically think account/organizations.

__ANSWER__

There will be a "shared services" account that handles the ECR and member accounts will use that to as the replication source

__QUESTION_END__

## Question 037

__QUESTION__

What is Amazon EKS, and what is Kubernetes?

__ANSWER__

Amazon Elastic Kubernetes Service (EKS) is AWS's managed Kubernetes service. Kubernetes is an open-source system for automated deployment, scaling, and management of containerized applications.

__QUESTION_END__

## Question 038

__QUESTION__

What is the main difference between ECS and EKS?

__ANSWER__

ECS is AWS-specific and not open-source. EKS uses Kubernetes, which is open-source and cloud agnostic, providing a more standardized container platform across cloud providers.

__QUESTION_END__

## Question 039

__QUESTION__

What are the three ways to manage or run nodes in an EKS cluster?

__ANSWER__

Managed node groups (AWS manages the EC2 nodes), self-managed nodes (you manage the EC2 nodes and Auto Scaling group), and Fargate (serverless, with no nodes to manage).

__QUESTION_END__

## Question 040

__QUESTION__

In Kubernetes, what is a Pod, and what does it run on?

__ANSWER__

A Pod is a Kubernetes workload unit, similar to an ECS task. Pods run on EKS worker nodes.

__QUESTION_END__

## Question 041

__QUESTION__

Which storage option works with EKS Fargate, according to the lecture?

__ANSWER__

Amazon EFS. The lecture identifies EFS as the only listed storage option that works with Fargate.

__QUESTION_END__

## Question 042

__QUESTION__

What is CSI in Amazon EKS, and what is it used for?

__EXAM__

__ANSWER__

CSI stands for Container Storage Interface. EKS uses CSI-compliant drivers to attach and manage storage volumes through Kubernetes StorageClass manifests.

__QUESTION_END__

## Question 043

__QUESTION__

How does Amazon EKS Pod Identity allow Pods to access AWS services?

__ANSWER__

A Kubernetes Service Account is associated with an IAM role. Pods using that Service Account receive temporary credentials for the role and can make AWS API calls to services such as S3 and DynamoDB. The EKS Pod Identity Agent provides the credential bridge.

__QUESTION_END__

## Question 044

__QUESTION__

What is the purpose of the EKS Pod Identity Agent?

__ANSWER__

It runs on each node and acts as the bridge that provides AWS temporary credentials to Pods through their Kubernetes Service Accounts.

__QUESTION_END__

## Question 045

__QUESTION__

What does the Horizontal Pod Autoscaler (HPA) scale, and what metrics can it use?

__ANSWER__

HPA scales the number of Pod replicas, not the number of nodes. It can use CPU, memory, and custom metrics.

__QUESTION_END__

## Question 046

__QUESTION__

What happens when HPA creates additional Pods but the EKS cluster has insufficient node capacity?

__ANSWER__

The new Pods remain pending until a node autoscaler adds sufficient compute capacity.

__QUESTION_END__

## Question 047

__QUESTION__

What is the difference between Cluster Autoscaler and Karpenter?

__ANSWER__

Cluster Autoscaler generally adds nodes of the same instance type within an Auto Scaling group. Karpenter can launch different instance types and right-sized compute resources based on workload demand.

__QUESTION_END__

## Question 048

__QUESTION__

What is EKS Auto Mode?

__ANSWER__

An AWS-managed version of Karpenter that automatically scales EKS compute resources without requiring you to deploy and manage Karpenter yourself.

__QUESTION_END__

## Question 049

__QUESTION__

What are the two layers of autoscaling in EKS, and what handles each?

__ANSWER__

The Pod layer uses Horizontal Pod Autoscaler (HPA) to scale Pod replicas. The node layer uses Cluster Autoscaler, Karpenter, or EKS Auto Mode to add compute capacity.

__QUESTION_END__

## Question 050

__QUESTION__

What does the AWS Load Balancer Controller do in EKS?

__ANSWER__

It automatically creates and manages AWS load balancers for Kubernetes applications. It supports ALBs through Ingress resources and NLBs through Kubernetes Services.

__QUESTION_END__

## Question 051

__QUESTION__

Which AWS component should you install to automatically expose EKS applications through ALBs or NLBs?

__ANSWER__

The AWS Load Balancer Controller for EKS.

__QUESTION_END__

## Question 052

__QUESTION__

What is Amazon ECS Anywhere?

__ANSWER__

A service that allows you to run and manage ECS containers on customer-managed infrastructure, including on-premises servers and virtual machines.

__QUESTION_END__

## Question 053

__QUESTION__

Which two agents must be installed on-premises for ECS Anywhere?

__ANSWER__

The ECS container agent, which registers with the ECS cluster, and the SSM agent, which registers with AWS Systems Manager.

__QUESTION_END__

## Question 054

__QUESTION__

Which ECS launch type is used for ECS Anywhere?

__ANSWER__

External launch type.

__QUESTION_END__

## Question 055

__QUESTION__

Does ECS Anywhere require an internet connection to AWS?

__ANSWER__

Yes. It requires a stable internet connection to the designated AWS Region so the on-premises infrastructure can communicate with the ECS and SSM services.

__QUESTION_END__

## Question 056

__QUESTION__

What are common use cases for ECS Anywhere?

__ANSWER__

Meeting compliance, regulatory, and latency requirements, and running workloads such as machine learning, video processing, and data processing outside AWS Regions.

__QUESTION_END__

## Question 057

__QUESTION__

What is Amazon EKS Anywhere?

__ANSWER__

A service that allows you to create and operate Kubernetes clusters on customer-managed infrastructure, such as an on-premises data center.

__QUESTION_END__

## Question 058

__QUESTION__

What is Amazon EKS Distro?

__ANSWER__

Amazon's distribution of Kubernetes, which is also used to run the Amazon EKS service. It allows you to run the same distribution on-premises.

__QUESTION_END__

## Question 059

__QUESTION__

What tool is used to install an EKS Anywhere cluster on-premises?

__ANSWER__

The EKS Anywhere installer.

__QUESTION_END__

## Question 060

__QUESTION__

What is the purpose of the EKS Connector?

__ANSWER__

It optionally connects an on-premises EKS Anywhere cluster to AWS, allowing Amazon EKS to manage the cluster through the AWS environment.

__QUESTION_END__

## Question 061

__QUESTION__

What is the difference between connected and fully disconnected EKS Anywhere modes?

__ANSWER__

Connected modes allow the on-premises cluster to communicate with AWS and be managed through the EKS console. Fully disconnected mode operates without an AWS connection and uses open-source tools on-premises for cluster management.

__QUESTION_END__

## Question 062

__QUESTION__

What is the key difference between ECS Anywhere and EKS Anywhere regarding AWS connectivity?

__ANSWER__

ECS Anywhere requires a stable internet connection to AWS. EKS Anywhere can operate fully disconnected from AWS.

__QUESTION_END__

## Question 063

__QUESTION__

What are some common AWS service integrations with Lambda?

__ANSWER__

API Gateway, Kinesis, DynamoDB Streams, S3, IoT, EventBridge, CloudWatch Logs, SNS, Cognito, and SQS.

__QUESTION_END__

## Question 064

__QUESTION__

How does a serverless thumbnail creation architecture using Lambda work?

__ANSWER__

An image uploaded to S3 triggers Lambda, which creates a thumbnail and uploads it to S3. Metadata about the image can also be stored in DynamoDB.

__QUESTION_END__

## Question 065

__QUESTION__

How can you create a serverless CRON job using Lambda?

__ANSWER__

Use Amazon EventBridge to trigger a Lambda function on a schedule, such as once every hour.

__QUESTION_END__

## Question 066

__QUESTION__

Which programming languages are commonly supported by AWS Lambda, and how can other languages be supported?

__ANSWER__

Node.js, Python, Java, C#, .NET Core, PowerShell, and Ruby are supported. Other languages, such as Rust and Golang, can use the Lambda Custom Runtime API.

__QUESTION_END__

## Question 067

__QUESTION__

When should you prefer ECS or Fargate over Lambda for container workloads?
__EXAM__

__ANSWER__

When running general Docker container images and workloads, ECS or Fargate is generally preferred. Lambda container images must implement the Lambda Runtime API.

__QUESTION_END__

## Question 068

__QUESTION__

What is the maximum execution time for an AWS Lambda function?

__ANSWER__

15 minutes.

__QUESTION_END__

## Question 069

__QUESTION__

What are the maximum Lambda deployment package sizes?

__ANSWER__

50 MB zipped and 250 MB unzipped, including layers.

__QUESTION_END__

## Question 070

__QUESTION__

What are the default Lambda concurrency limit and its purpose?

__ANSWER__

1,000 concurrent executions by default. It limits how many Lambda executions can run simultaneously. The soft limit can be increased through AWS Service Quotas.

__QUESTION_END__

## Question 071

__QUESTION__

What is reserved concurrency in AWS Lambda?

__ANSWER__

Reserved concurrency reserves execution capacity for a specific Lambda function while also setting its maximum concurrency limit.

__QUESTION_END__

## Question 072

__QUESTION__

What happens when a Lambda function exceeds its concurrency limit?

__ANSWER__

Additional invocations are throttled. Requests can be retried, or you can request a concurrency quota increase through AWS Service Quotas.

__QUESTION_END__

## Question 073

__QUESTION__

Why would you reserve concurrency for individual Lambda functions?

__ANSWER__

To prevent one heavily used function from consuming all available concurrency and causing other functions, such as API Gateway integrations, to be throttled.

__QUESTION_END__

## Question 074

__QUESTION__

What are the three Lambda traffic-shifting deployment strategies supported by CodeDeploy?

__ANSWER__

Linear (gradually shifts traffic at regular intervals), Canary (shifts a small percentage first, then the remainder), and All-at-once (immediately shifts all traffic).

__QUESTION_END__

## Question 075

__QUESTION__

What are pre-traffic and post-traffic hooks used for in Lambda deployments?

__ANSWER__

They run health checks to validate the new Lambda version before or after traffic is shifted.

__QUESTION_END__

## Question 076

__QUESTION__

Which AWS services are used to monitor and trace Lambda functions?

__ANSWER__

CloudWatch Logs and CloudWatch Metrics provide execution logs and performance metrics. AWS X-Ray provides distributed tracing of Lambda invocations.

__QUESTION_END__

## Question 077

__QUESTION__

What permissions does a Lambda execution role need for CloudWatch and X-Ray monitoring?

__ANSWER__

It needs the appropriate permissions to write execution logs to CloudWatch Logs and send tracing data to AWS X-Ray.

__QUESTION_END__

## Question 078

__QUESTION__

Can a Lambda function deployed in a public subnet automatically access the internet?

__ANSWER__

No. Lambda does not automatically receive internet access from being placed in a public subnet.

__QUESTION_END__

## Question 079

__QUESTION__

How can a Lambda function deployed in a private subnet access the public internet?

__ANSWER__

Route its traffic through a NAT Gateway or NAT Instance in a public subnet, which then uses an Internet Gateway.

__QUESTION_END__

## Question 080

__QUESTION__

How can a Lambda function in a private subnet access DynamoDB without using a NAT Gateway?

__ANSWER__

Create a VPC endpoint for DynamoDB, allowing the Lambda function to access the service without routing traffic through the public internet.

__QUESTION_END__

## Question 081

__QUESTION__

How can you give a Lambda function a fixed public IP address when accessing external APIs?

__ANSWER__

Deploy Lambda in a private subnet and route its internet traffic through a NAT Gateway with an attached Elastic IP. The external API will see that fixed Elastic IP as the source address.

__QUESTION_END__

## Question 082

__QUESTION__

Does Lambda CloudWatch Logs integration work when Lambda is deployed in a private subnet without NAT or an Internet Gateway?

__ANSWER__

Yes. CloudWatch Logs integration is handled by the Lambda service itself.

__QUESTION_END__

## Question 083

__QUESTION__

What is the difference between synchronous and asynchronous Lambda invocation?

__ANSWER__

Synchronous invocation makes the caller wait for the Lambda response. Asynchronous invocation allows the source service to invoke Lambda without waiting for the result.

__QUESTION_END__

## Question 084

__QUESTION__

Which services commonly invoke Lambda synchronously?

__ANSWER__

AWS CLI, AWS SDK, and API Gateway.

__QUESTION_END__

## Question 085

__QUESTION__

Which services commonly invoke Lambda asynchronously?

__ANSWER__

Amazon SNS, Amazon S3, and Amazon EventBridge.

__QUESTION_END__

## Question 086

__QUESTION__

How does error handling differ between synchronous and asynchronous Lambda invocations?

__ANSWER__

With synchronous invocation, the client handles retries and error handling. With asynchronous invocation, Lambda automatically retries failed executions.

__QUESTION_END__

## Question 087

__QUESTION__

What does idempotency mean in AWS Lambda, and why is it important?

__ANSWER__

Idempotency means processing the same event multiple times produces the same effective result as processing it once. It is important because asynchronous Lambda invocations can be retried and executed multiple times.

__QUESTION_END__

## Question 088

__QUESTION__

What is a Lambda dead-letter queue (DLQ), and which services can be used for it?

__ANSWER__

A DLQ captures events that fail asynchronous Lambda processing after retries. It can use Amazon SQS or Amazon SNS.

__QUESTION_END__

## Question 089

__QUESTION__

What is the difference between S3 → SNS → Lambda and S3 → SNS → SQS → Lambda?

__ANSWER__

SNS directly invokes Lambda for immediate processing and potentially high concurrency. Adding SQS provides message buffering and batch processing, but can introduce processing delays.

__QUESTION_END__

## Question 090

__QUESTION__

Why would you add SQS between SNS and Lambda?

__ANSWER__

To buffer incoming messages, support batch processing, and retain messages when Lambda cannot successfully process them.

__QUESTION_END__

## Question 091

__QUESTION__

What are AWS Lambda Durable Functions designed to do?

__ANSWER__

Run multi-step workflows lasting from minutes to months, written as ordinary Lambda code using the Durable Execution SDK.

__QUESTION_END__

## Question 092

__QUESTION__

How are Lambda Durable Functions different from traditional Lambda functions?

__ANSWER__

They support long-running, multi-step workflows with checkpointing, waits, and callbacks.

__QUESTION_END__

## Question 093

__QUESTION__

Do Lambda Durable Functions require a separate Step Functions state machine?

__ANSWER__

No. The workflow is written directly in Lambda function code using the Durable Execution SDK.

__QUESTION_END__

## Question 094

__QUESTION__

What happens when a Lambda Durable Function reaches a wait or callback?

__ANSWER__

Execution is suspended. When it resumes, the function replays its code but skips steps that have already completed.

__QUESTION_END__

## Question 095

__QUESTION__

What is checkpointing in Lambda Durable Functions?

__ANSWER__

Saving the results of completed steps so they are not executed again when the workflow resumes.

__QUESTION_END__

## Question 096

__QUESTION__

How long can a Lambda Durable Function workflow run?

__ANSWER__

Up to one year.

__QUESTION_END__

## Question 097

__QUESTION__

Are you charged for compute while a Lambda Durable Function is suspended during a wait or callback?

__ANSWER__

No. Billing is for the compute used during active execution.

__QUESTION_END__

## Question 098

__QUESTION__

What is the main development advantage of Lambda Durable Functions?

__ANSWER__

The workflow and business logic can be kept in one codebase, making development and unit testing easier.

__QUESTION_END__

## Question 099

__QUESTION__

What is the primary difference between Step Functions and Lambda Durable Functions?

__ANSWER__

Step Functions use a visual, declarative state machine. Lambda Durable Functions use a code-first workflow written inside the Lambda function.

__QUESTION_END__

## Question 100

__QUESTION__

How do Step Functions and Lambda Durable Functions differ in their AWS service integrations?

__ANSWER__

Step Functions have over 200 built-in integrations. Lambda Durable Functions require developers to add integrations themselves using SDK calls.

__QUESTION_END__

## Question 101

__QUESTION__

Which provides more execution visibility: Step Functions or Lambda Durable Functions?

__ANSWER__

Step Functions provide execution history and easier auditing. Lambda Durable Functions provide checkpoints and logs.

__QUESTION_END__

## Question 102

__QUESTION__

When should you choose Step Functions over Lambda Durable Functions?

__ANSWER__

When orchestrating many AWS services and teams.

__QUESTION_END__

## Question 103

__QUESTION__

When should you choose Lambda Durable Functions over Step Functions?

__ANSWER__

When the workflow is developer-centric and the business logic is best kept together in one codebase.

__QUESTION_END__

## Question 104

__QUESTION__

When might you choose Step Functions Express instead of Step Functions Standard?

__ANSWER__

For high-volume, short-duration event processing, up to five minutes.

__QUESTION_END__

## Question 105

__QUESTION__

What is a Lambda cold start?

__ANSWER__

When a new execution environment is created and initialized, including loading the code, running code outside the handler, and loading dependencies or SDKs.

__QUESTION_END__

## Question 106

__QUESTION__

Why can a Lambda cold start increase latency?

__ANSWER__

The first request handled by a new execution environment must wait for initialization to finish.

__QUESTION_END__

## Question 107

__QUESTION__

What does Provisioned Concurrency do?

__ANSWER__

Allocates and initializes Lambda execution environments before the function is invoked, reducing cold-start latency.

__QUESTION_END__

## Question 108

__QUESTION__

Where can Provisioned Concurrency be configured?

__ANSWER__

On a Lambda function version or alias.

__QUESTION_END__

## Question 109

__QUESTION__

How can Provisioned Concurrency be managed automatically?

__ANSWER__

Using Application Auto Scaling with target tracking or scheduled scaling.

__QUESTION_END__

## Question 110

__QUESTION__

Is Provisioned Concurrency a maximum concurrency limit?

__ANSWER__

No. Traffic exceeding the provisioned amount can use additional on-demand concurrency, but those additional executions may experience cold starts.

__QUESTION_END__

## Question 111

__QUESTION__

What are the four types of AWS load balancers, what is the purpose of each, and what target groups do they support?

__ANSWER__

1. Classic Load Balancer (CLB): Older-generation load balancer supporting HTTP, HTTPS, TCP, and SSL. Routes traffic to EC2 instances.

2. Application Load Balancer (ALB): Layer 7 load balancer for HTTP/HTTPS, supporting application-level routing, redirects, and WebSockets. Targets: EC2 instances, ECS tasks, Lambda functions, and private IP addresses.

3. Network Load Balancer (NLB): Layer 4 load balancer designed for high performance and TCP, TLS, and UDP traffic. Targets: EC2 instances, IP addresses (including on-premises servers), and Application Load Balancers.

4. Gateway Load Balancer (GWLB): Layer 3 load balancer for distributing traffic through third-party network virtual appliances such as firewalls and intrusion detection systems. Targets: EC2 instances and private IP addresses.

__QUESTION_END__

## Question 112

__QUESTION__

What are the main differences between ALB, NLB, and GWLB?

__ANSWER__

ALB operates at Layer 7 for HTTP/HTTPS routing. NLB operates at Layer 4 for TCP/UDP traffic. GWLB operates at Layer 3 for IP traffic inspection.

__QUESTION_END__

## Question 113

__QUESTION__

What target types can an Application Load Balancer use?

__ANSWER__

EC2 instances, ECS tasks, Lambda functions, and private IP addresses.

__QUESTION_END__

## Question 114

__QUESTION__

What is the purpose of an NLB forwarding traffic to an ALB?

__ANSWER__

To combine NLB static IP addresses with ALB Layer 7 routing capabilities.

__QUESTION_END__

## Question 115

__QUESTION__

What is the purpose of a Gateway Load Balancer?

__ANSWER__

To distribute traffic across third-party virtual appliances for firewalling, intrusion detection, and deep packet inspection.

__QUESTION_END__

## Question 116

__QUESTION__

__EXAM__ Why is ALB preferred over CLB when multiple SSL certificates are required?

__ANSWER__

ALB supports SNI, allowing multiple SSL certificates. CLB supports only one certificate.

__QUESTION_END__

## Question 117

__QUESTION__

__EXAM__ How does two-way SSL authentication work with a Classic Load Balancer?

__ANSWER__

Using TCP-to-TCP traffic, SSL authentication occurs at the EC2 instance rather than the load balancer.

__QUESTION_END__

## Question 118

__QUESTION__

__EXAM__ When should a Network Load Balancer be used instead of an ALB?

__ANSWER__

When very high performance, low latency, TCP/UDP support, or static IP addresses are required.

__QUESTION_END__

## Question 119

__QUESTION__

__EXAM__ What is the difference between regional and zonal NLB DNS names?

__ANSWER__

Regional DNS resolves to all enabled AZ node IPs. Zonal DNS resolves to one specific AZ node IP.

__QUESTION_END__

## Question 120

__QUESTION__

__EXAM__ Why would an application use zonal NLB DNS names?

__ANSWER__

To direct traffic to the NLB node in the same AZ, reducing cross-AZ latency and data transfer costs.

__QUESTION_END__

## Question 121

__QUESTION__

__EXAM__ What application logic is needed to use zonal NLB DNS names?

__ANSWER__

The application must identify its Availability Zone and resolve the corresponding zonal DNS name.

__QUESTION_END__

## Question 122

__QUESTION__

__EXAM__ Which protocol and port does Gateway Load Balancer use?

__ANSWER__

GENEVE protocol on port 6081.

__QUESTION_END__

## Question 123

__QUESTION__

__EXAM__ What are the two primary functions of a Gateway Load Balancer?

__ANSWER__

It acts as a transparent network gateway and distributes traffic across virtual appliances.

__QUESTION_END__

## Question 124

__QUESTION__

__EXAM__ Which target types can Gateway Load Balancer use?

__ANSWER__

EC2 instances and private IP addresses.

__QUESTION_END__

## Question 125

__QUESTION__

What is cross-zone load balancing, and how does traffic distribution differ when it is enabled versus disabled?

__ANSWER__

Enabled: each load balancer node distributes traffic across all registered instances in every AZ. Disabled: each node distributes traffic only to instances in its own AZ. Unequal instance counts can therefore cause uneven traffic distribution.

__QUESTION_END__

## Question 126

__QUESTION__

How do CLB, ALB, NLB, and GWLB handle cross-zone load balancing by default, and what are the associated inter-AZ data charges?

__ANSWER__

- CLB: disabled, no additional inter-AZ charges when enabled. 
- ALB: always enabled, no additional charges. 
- NLB and GWLB: disabled by default, charges apply when enabled.

__QUESTION_END__

## Question 127

__QUESTION__

What are sticky sessions, how do they work, and what are their benefits and disadvantages?

__ANSWER__

They maintain client-to-backend affinity using cookies with expiration dates. They preserve locally stored session data, such as login information, but can create uneven backend traffic. Supported by CLB and ALB.

__QUESTION_END__

## Question 128

__QUESTION__

How can an ALB authenticate users before forwarding requests, and what options exist for handling unauthenticated users?

__ANSWER__

Use an HTTPS listener with authenticate-oidc or authenticate-cognito. Unauthenticated users can be authenticated (default), denied, or allowed.

__QUESTION_END__

## Question 129

__QUESTION__

How can ALB, Cognito, and IAM Identity Center work together to authenticate and authorize access to an ECS application?

__ANSWER__

Cognito integrates with IAM Identity Center through SAML 2.0 federation. User groups can be passed as attributes, allowing authentication and authorization before requests reach the ECS backend.

__QUESTION_END__

## Question 130

__QUESTION__

What are the three types of APIs supported by API Gateway, and how do HTTP APIs differ from REST APIs at a high level?

__ANSWER__

REST, HTTP, and WebSocket APIs. HTTP APIs are simpler, lower-latency, and cheaper, but offer fewer features than REST APIs.

__QUESTION_END__

## Question 131

__QUESTION__

What integrations and authorization mechanisms does HTTP API support, and what important REST API features does it lack?

__ANSWER__

Lambda proxy, HTTP proxy, and private integrations; OIDC and OAuth 2.0 authorization. It lacks data mapping, usage plans, API keys, and resource policies.

__QUESTION_END__

## Question 132

__QUESTION__

Why would you choose an HTTP API instead of a REST API, and what trade-offs should you consider?

__EXAM__

__ANSWER__

Choose HTTP API for lower cost, lower latency, and simpler proxy-based integrations. Choose REST API when you need features such as data mapping, resource policies, API keys, or usage plans.

__QUESTION_END__

## Question 133

__QUESTION__

What are the main capabilities API Gateway adds when exposing an API, beyond simply forwarding requests to a backend?

__ANSWER__

It provides API versioning, authorization, API keys and usage plans, throttling, scaling, request/response transformations, OpenAPI support, and CORS.

__QUESTION_END__

## Question 134

__QUESTION__

How do API Gateway stages and Lambda aliases work together to support deployment and rollback?

__ANSWER__

Stages such as dev, test, and prod represent API deployments. A stage can point to a Lambda alias, and the alias can point to a function version. API deployment history allows rollback to an earlier deployment.

__QUESTION_END__

## Question 135

__QUESTION__

What are the three API Gateway endpoint types, and when would each be appropriate?

__ANSWER__

Edge-Optimized routes through CloudFront edge locations for global clients; Regional serves clients in the same Region and can be combined with CloudFront; Private is accessible within a VPC using an ENI and resource policy.

__QUESTION_END__

## Question 136

__QUESTION__

How does API Gateway caching reduce backend traffic, and what control do administrators and clients have over the cache?

__ANSWER__

API Gateway returns cached responses instead of calling the backend. The default TTL is 300 seconds. Administrators can flush the cache, while authorized clients can request invalidation using Cache-Control: max-age=0.

__QUESTION_END__

## Question 137

__QUESTION__

How do API Gateway's 4xx and 5xx errors help identify whether a failure is client-side or backend-side?

__ANSWER__

4xx indicates a client-side issue, such as a bad request, access denial, or throttling. 5xx indicates a server-side or integration issue, such as bad Lambda output, an unavailable backend, or a timeout.

__QUESTION_END__

## Question 138

__QUESTION__

__EXAM__ Why expose an AWS service API through API Gateway, and what are two examples of this integration?

__ANSWER__

It provides a controlled API layer with features such as authentication and rate control. Examples include starting a Step Functions workflow and posting a message to SQS.

__QUESTION_END__

## Question 139

__QUESTION__

__EXAM__ Why is a Lambda-generated S3 pre-signed URL a better architecture for large uploads than proxying S3 PutObject through API Gateway?

__ANSWER__

API Gateway has a 10 MB payload limit. Lambda can generate a pre-signed URL so the client uploads directly to S3, avoiding that limit and supporting much larger files.

__QUESTION_END__

## Question 140

__QUESTION__

__EXAM__ What solution architecture considerations determine whether API Gateway is appropriate for a request?

__ANSWER__

Consider its 29-second request timeout and 10 MB payload limit. Long-running requests or large uploads may need an alternative architecture, such as using Lambda to generate an S3 pre-signed URL.

__QUESTION_END__

## Question 141

__QUESTION__

API-G Timeout? 
API-G Max payload?
Lambda Timeout?

__ANSWER__

API-G timeout is 29 seconds

API-G Max payload - 10MB

Lambda timeout is 3 seconds default up to 15 minutes (according to AI)

__QUESTION_END__

## Question 142

__QUESTION__

Why would you add API-G to an Application Load Balancer.

__ANSWER__

This would provide a layer that as rate limiting, caching, user auth, API keys, etc.

You may want to offer an end point to send SQS message.. API-G transformation -> SQS

__QUESTION_END__

## Question 143

__QUESTION__

How do invalidate cache?

__ANSWER__

header `Cache-Control: max-age: 0` (requires proper IAM auth)

__QUESTION_END__

## Question 144

__QUESTION__

How do API Gateway usage plans and API keys work together to manage customer access, and how do throttling and quotas differ?

__ANSWER__

Usage plans define access to deployed API stages and methods. API keys identify individual clients and allow usage to be measured. Throttling limits the request rate, while quotas limit the total number of requests within a specified period.

__QUESTION_END__

## Question 145

__QUESTION__

What happens when API Gateway returns a 429 Too Many Requests error, and how should the client handle it?

__ANSWER__

A request limit has been exceeded. The client should implement a retry mechanism with exponential backoff, progressively increasing the delay between retries to reduce pressure on the API.

__QUESTION_END__

## Question 146

__QUESTION__

How do WebSocket APIs support real-time applications, and how would API Gateway, Lambda and DynamoDB work together in a chat application?

__ANSWER__

WebSocket APIs provide persistent, two-way communication. Lambda handles connections, messages and disconnections, while DynamoDB can store connection IDs and messages. Backend services use the @connections endpoint to push messages to specific connected clients.

__QUESTION_END__

## Question 147

__QUESTION__

How can an application privately access an API Gateway API, and what are the two levels of access control?

__ANSWER__

An application accesses the private API through a VPC interface endpoint. A VPC endpoint policy controls access through the endpoint, while an API Gateway resource policy controls access to the API using conditions such as aws:SourceVpc and aws:SourceVpce.

__QUESTION_END__

## Question 148

__QUESTION__

__EXAM__ How does the strangler fig pattern use API Gateway to modernize a legacy backend without breaking existing clients?

__ANSWER__

API Gateway provides a consistent front end while individual routes are gradually migrated to modern services such as Lambda or ECS. Legacy routes continue operating, and payload transformations can bridge incompatible formats. Once all routes are migrated, the legacy backend can be retired.

__QUESTION_END__

## Question 149

__QUESTION__

What is the Strangler Fig pattern

__ANSWER__

The **Strangler Fig pattern** is a gradual migration strategy for replacing a legacy application without rewriting the entire system at once. You incrementally move functionality into a new application or microservices while the legacy system continues operating.

In AWS, **API Gateway** can act as the routing layer. Initially, requests go to the legacy application. As individual features are migrated, API Gateway routes the corresponding requests to the new services (such as Lambda functions), while unmigrated requests continue going to the legacy application. Eventually, the legacy system can be retired. The primary benefit is reducing migration risk and avoiding a disruptive, all-at-once replacement.

> If I have a legacy app..  I could introduce API-G that is mostly passive.  Over time as I have more features built for the new app, I can migrate one path/route at a time

__QUESTION_END__

## Question 150

__QUESTION__

What is AWS AppSync, how does GraphQL work, and what types of data sources can AppSync combine?

__ANSWER__

AppSync is a managed GraphQL service that lets applications request exactly the data they need. It can combine data from DynamoDB, Aurora, OpenSearch, Lambda and HTTP APIs.

__QUESTION_END__

## Question 151

__QUESTION__

How do GraphQL subscriptions provide real-time updates to multiple clients through AppSync?

__ANSWER__

Clients subscribe to events through GraphQL. When a backend mutation changes data, AppSync processes it through a resolver and automatically pushes updates to subscribers over WebSockets.

__QUESTION_END__

## Question 152

__QUESTION__

What is the difference between AppSync subscriptions and API Gateway WebSocket APIs regarding connection management?

__ANSWER__

AppSync automatically manages WebSocket connections through GraphQL subscriptions. API Gateway WebSocket APIs require developers to manage connection IDs and implement the backend messaging mechanism.

__QUESTION_END__

## Question 153

__QUESTION__

How do GraphQL schemas, resolvers and data sources work together within AppSync?

__ANSWER__

Schemas define available data types and operations. Resolvers determine how operations interact with data sources such as DynamoDB, Aurora, OpenSearch, Lambda and HTTP endpoints.

__QUESTION_END__

## Question 154

__QUESTION__

__EXAM__ When should you choose AWS AppSync in an AWS architecture or exam scenario?

__ANSWER__

Choose AppSync when an application requires __GraphQL__ APIs, precise data queries, integration across multiple data sources, or real-time client updates through GraphQL subscriptions.

__QUESTION_END__

## Question 155

__QUESTION__

What are the four DNS record types covered in the lecture, and what is the purpose of each?

__ANSWER__

A maps hostnames to IPv4 addresses. AAAA maps hostnames to IPv6 addresses. CNAME maps one hostname to another. NS identifies the name servers for a hosted zone.

__QUESTION_END__

## Question 156

__QUESTION__

How do CNAME and alias records differ, and how would you map a root domain to an AWS load balancer?

__ANSWER__

CNAME maps one hostname to another but cannot be used at the zone apex. An alias supports root and non-root domains and can point to a supported AWS resource such as an Elastic Load Balancer.

__QUESTION_END__

## Question 157

__QUESTION__

How does choosing a high or low TTL affect DNS traffic, costs and the propagation of record changes?

__ANSWER__

A high TTL reduces DNS queries but keeps outdated records cached longer. A low TTL allows changes to reach clients sooner but increases DNS queries and potential costs.

__QUESTION_END__

## Question 158

__QUESTION__

How do simple, weighted, latency-based and failover routing policies differ in purpose?

__geolocation__

__ANSWER__

Simple returns values for a resource. Weighted distributes traffic by assigned proportions. Latency-based selects the lowest-latency region. Failover switches from a primary to a secondary resource when the primary fails.

__QUESTION_END__

## Question 159

__QUESTION__

How do geolocation, geoproximity, Multi-Value Answer and IP-based routing differ in how they select resources?

__ANSWER__

Geolocation uses the user's location. Geoproximity uses geographic proximity and bias. Multi-Value Answer returns up to eight healthy records. IP-based routing uses client CIDR blocks.

__QUESTION_END__

## Question 160

__QUESTION__

__EXAM__ Which DNS record types did the instructor identify as necessary to know for the Solutions Architect Professional exam?

__ANSWER__

A, AAAA, CNAME and NS. The instructor specifically identifies these four record types as the exam focus.

__QUESTION_END__

## Question 161

__QUESTION__

What is a Route 53 hosted zone, and what are the differences between public and private hosted zones?

__ANSWER__

A hosted zone is a container of DNS records used to route traffic for a domain and its subdomains.

- Public hosted zone: Allows internet clients to resolve public DNS records.
- Private hosted zone: Allows associated VPCs to resolve private DNS records, such as the private IP addresses of EC2 instances and internal databases.

Private hosted zones can also be associated with VPCs in other AWS accounts.

__QUESTION_END__

## Question 162

__QUESTION__

Which two VPC settings must be enabled when using a Route 53 private hosted zone?

__ANSWER__

- enableDnsHostnames
- enableDnsSupport

__QUESTION_END__

## Question 163

__QUESTION__

What is DNSSEC, what does it protect against, and which Route 53 hosted zones support DNSSEC signing?

__ANSWER__

DNSSEC (DNS Security Extensions) verifies the integrity and origin of DNS data, helping protect against DNS-related man-in-the-middle attacks.

Route 53 supports DNSSEC signing for public hosted zones only.

__QUESTION_END__

## Question 164

__QUESTION__

How can you use Route 53 as your DNS provider if your domain is registered with a third-party registrar?

__ANSWER__

Create a public hosted zone in Route 53 and update the domain's NS records at the third-party registrar to point to the Route 53 name servers.

The domain can remain registered with the third-party registrar.

__QUESTION_END__

## Question 165

__QUESTION__

What is the difference between public DNS query logging and Route 53 Resolver query logging, and where can each send logs?

__ANSWER__

- Public DNS query logging: Logs internet queries against public hosted zones and sends them to CloudWatch Logs in us-east-1.
- Resolver query logging: Logs queries originating from VPCs and resolver endpoints. Logs can be sent to CloudWatch Logs, Amazon S3 or Amazon Data Firehose.

Resolver query logging configurations can be shared with other accounts using AWS RAM.

__QUESTION_END__

## Question 166

__QUESTION__

What are the three types of Route 53 health checks, and what does each monitor?

__ANSWER__

- Endpoint health checks: Monitor the health of an application, server or endpoint.
- Calculated health checks: Monitor the status of other health checks.
- CloudWatch alarm health checks: Monitor CloudWatch alarms, allowing health to be determined using metrics and thresholds, including for private resources.

All three types publish CloudWatch metrics.

__QUESTION_END__

## Question 167

__QUESTION__

__EXAM__ What is split-view DNS (split-horizon DNS), and how can Route 53 return different IP addresses for the same domain name to internal and external clients?

__ANSWER__

Create a public hosted zone and a private hosted zone with the same domain name, such as example.com, but configure different record values.

For example:
- An external client querying app.example.com receives the public IP address from the public hosted zone.
- An internal client in an associated VPC querying app.example.com receives the private IP address from the private hosted zone.

A record that exists only in the private hosted zone cannot be resolved by an internet client.

This allows internal and external users to access different applications, content or authentication mechanisms using the same domain name.

__QUESTION_END__

## Question 168

__QUESTION__

What are the three types of Route 53 health checks, and what does each monitor?

__ANSWER__

- Endpoint health checks: Monitor public applications, servers or AWS resources.
- Calculated health checks: Monitor the results of other health checks.
- CloudWatch alarm health checks: Monitor CloudWatch alarms, allowing health checks for private resources.

__QUESTION_END__

## Question 169

__QUESTION__

How do Route 53 endpoint health checks determine whether a public endpoint is healthy?

__ANSWER__

- Approximately 15 health checkers distributed around the world send requests to the endpoint.
- If more than 18% of the health checkers report that the endpoint is healthy, Route 53 considers it healthy.
- HTTP and HTTPS health checks require a 2xx or 3xx response.
- Route 53 can also check the first 5,120 bytes of a text-based response for specific text.
- The endpoint must allow incoming requests from the Route 53 health checkers' IP address ranges.

__QUESTION_END__

## Question 170

__QUESTION__

What protocols and intervals are supported by Route 53 endpoint health checks?

__ANSWER__

Supported protocols:
- HTTP
- HTTPS
- TCP

Supported intervals:
- 30 seconds: Regular health check.
- 10 seconds: Fast health check, at a higher cost.

__QUESTION_END__

## Question 171

__QUESTION__

What is a Route 53 calculated health check, and how does it determine the health of multiple resources?

__ANSWER__

A calculated health check combines the results of multiple child health checks into a single parent health check.

- It can monitor up to 255 child health checks.
- Conditions can include AND, OR and NOT.
- You can specify how many child health checks must pass for the parent to be healthy.

__QUESTION_END__

## Question 172

__QUESTION__

How can Route 53 monitor the health of a private resource that its public health checkers cannot directly access?

__ANSWER__

Use a CloudWatch alarm health check:

1. Monitor the private resource using a CloudWatch metric.
2. Create a CloudWatch alarm based on the metric.
3. Configure a Route 53 health check to monitor the alarm.
4. When the alarm enters the ALARM state, the Route 53 health check becomes unhealthy in the configuration described.

This allows Route 53 to monitor private resources without directly accessing their private endpoints.

__QUESTION_END__

## Question 173

__QUESTION__

What is the difference between Route 53 ARC zonal shift and zonal autoshift?

__ANSWER__

- Zonal shift: You initiate the movement of traffic away from an impaired Availability Zone to healthy AZs within the same Region.
- Zonal autoshift: AWS automatically shifts traffic away from an impaired AZ.

Both operate within a Region.

__QUESTION_END__

## Question 174

__QUESTION__

What is ARC routing control, and how does it support a multi-Region disaster recovery setup?

__ANSWER__

Routing control provides on-off switches that allow you to control DNS failover between Regions.

For example, if Region A is active and Region B is on standby, you can change the routing control switch to direct users to Region B through Route 53.

__QUESTION_END__

## Question 175

__QUESTION__

How do Route 53, Global Accelerator and ARC routing control differ in how they fail traffic over to a healthy Region?

__ANSWER__

- Route 53: Automatically changes DNS answers based on health checks. DNS TTL and caching can delay the transition.
- Global Accelerator: Automatically reroutes traffic based on endpoint health at the edge, using the same anycast IP addresses without changing DNS.
- ARC routing control: You initiate the Region switch using an on-off switch. Route 53 then changes the DNS answer, so DNS caching and TTL still apply.

__QUESTION_END__

## Question 176

__QUESTION__

When should you choose Route 53, Global Accelerator or ARC for failover and disaster recovery?

__ANSWER__

- Route 53: When you need simple, automatic DNS failover.
- Global Accelerator: When you need fast failover, static IP addresses and the AWS network.
- ARC: When you need reliable Region switching and more comprehensive disaster recovery plans.

__QUESTION_END__

## Question 177

__QUESTION__

What is hybrid DNS in AWS, and when is it needed?

__ANSWER__

Hybrid DNS allows DNS queries to be resolved between an AWS VPC and external private networks, such as on-premises networks or other connected VPCs.

It is needed when resources in AWS must resolve private DNS names managed outside AWS, or external systems must resolve AWS private DNS names.

Connectivity can be provided through AWS Direct Connect or AWS VPN.

__QUESTION_END__

## Question 178

__QUESTION__

What is the difference between a Route 53 Resolver inbound endpoint and an outbound endpoint?

__ANSWER__

- Inbound endpoint: Allows external DNS resolvers, such as on-premises DNS servers, to forward DNS queries into the Route 53 Resolver to resolve AWS private DNS records.
- Outbound endpoint: Allows the Route 53 Resolver to forward DNS queries to external DNS resolvers, such as on-premises DNS servers, using resolver rules.

Inbound is on-premises to AWS; outbound is AWS to on-premises.

__QUESTION_END__

## Question 179

__QUESTION__

How does an inbound endpoint allow an on-premises server to resolve an EC2 instance's private DNS name?

__ANSWER__

1. The on-premises server queries its local DNS resolver for an AWS private DNS name.
2. The on-premises resolver has a conditional forwarding rule for the AWS private domain.
3. It forwards the query to the private IP addresses of the Route 53 inbound endpoint.
4. The inbound endpoint passes the query to the Route 53 Resolver.
5. The Route 53 Resolver obtains the record from the private hosted zone.
6. The answer is returned to the on-premises server.

__QUESTION_END__

## Question 180

__QUESTION__

How does an outbound endpoint allow an EC2 instance to resolve an on-premises private DNS name?

__ANSWER__

1. The EC2 instance sends a DNS query to the Route 53 Resolver.
2. The resolver matches the query against a forwarding rule.
3. The query is sent through the outbound endpoint.
4. The outbound endpoint forwards it to the target IP address of the on-premises DNS resolver.
5. The on-premises DNS resolver returns the DNS record.
6. The response is returned to the EC2 instance.

__QUESTION_END__

## Question 181

__QUESTION__

What are the three types of Route 53 Resolver rules, and what does each do?

__ANSWER__

- Forwarding rules: Conditionally forward DNS queries for specified domains to target DNS resolver IP addresses.
- System rules: Override forwarding rules and define different resolution behavior for a domain or subdomain.
- Auto-defined system rules: Automatically handle domains that Route 53 knows how to resolve internally, such as `ec2.internal` and private hosted zone domains.

__QUESTION_END__

## Question 182

__QUESTION__

How does Route 53 Resolver choose which rule to apply when multiple resolver rules match a DNS query?

__ANSWER__

It chooses the most specific matching rule.

For example, a rule for `acme.example.com` takes precedence over a broader rule for `example.com`.

__QUESTION_END__

## Question 183

__QUESTION__

How can Route 53 Resolver rules be shared across multiple AWS accounts?

__ANSWER__

Use AWS Resource Access Manager (AWS RAM).

A dedicated account can centrally manage resolver rules and share them with other accounts, allowing their VPCs to use the shared rules to forward DNS queries to the configured target IP addresses.

__QUESTION_END__

## Question 184

__QUESTION__

What is Route 53 Resolver DNS Firewall, and how does it help protect against DNS exfiltration?

__ANSWER__

Route 53 Resolver DNS Firewall filters outbound DNS queries passing through the Route 53 Resolver.

It can block malicious domains or allow only trusted domains.

It helps prevent DNS exfiltration by blocking DNS queries that a compromised application might use to send data to a malicious external domain.

Rules can be managed through AWS Firewall Manager, and logs can be sent to CloudWatch Logs or Route 53 Resolver Query Logs.

__QUESTION_END__

## Question 185

__QUESTION__

__EXAM__ How would you design hybrid DNS resolution so that on-premises systems can resolve AWS private hosted zone records and AWS resources can resolve on-premises private DNS records?

__ANSWER__

Use both Route 53 Resolver inbound and outbound endpoints.

**On-premises to AWS:**
- Create an inbound endpoint in the AWS VPC.
- Configure the on-premises DNS resolver with a conditional forwarding rule for the AWS private domain.
- Forward queries to the inbound endpoint's private IP addresses.
- Route 53 Resolver resolves the records from the AWS private hosted zone.

**AWS to on-premises:**
- Create an outbound endpoint in the AWS VPC.
- Create a forwarding rule for the on-premises private domain.
- Configure the target IP addresses as the on-premises DNS resolver addresses.
- Associate the resolver rule with the appropriate VPCs.

Connect the networks using Direct Connect or AWS VPN. Deploy endpoint network interfaces across two Availability Zones for high availability.

__QUESTION_END__

## Question 186

__QUESTION__

__EXAM__ How would you centrally manage DNS forwarding rules for multiple AWS accounts and VPCs?

__ANSWER__

Create and manage the Route 53 Resolver rules in a dedicated AWS account, then share them with other accounts using AWS Resource Access Manager (AWS RAM).

The other accounts can use the shared rules from their VPCs to forward DNS queries to the configured target IP addresses.

__QUESTION_END__

## Question 187

__QUESTION__

__EXAM__ How can you prevent resources in an AWS VPC from resolving malicious domains or using DNS queries to exfiltrate data?

__ANSWER__

Use Route 53 Resolver DNS Firewall.

Configure rules to block malicious domains or allow only trusted domains. DNS Firewall filters outbound DNS queries through the Route 53 Resolver and can help prevent compromised applications from sending data to malicious domains through DNS.

It can be managed through AWS Firewall Manager, with logs sent to CloudWatch Logs or Route 53 Resolver Query Logs.

__QUESTION_END__

## Question 188

__QUESTION__

What is AWS Global Accelerator, and how does it route traffic from global clients to an application?

__ANSWER__

AWS Global Accelerator improves application performance by using the AWS global network.

1. It provides two static Anycast IP addresses.
2. Clients connect to one of these IP addresses.
3. Anycast routing directs traffic to a nearby AWS edge location.
4. Traffic travels through the private AWS global network.
5. It reaches the application endpoint in the destination Region.

__QUESTION_END__

## Question 189

__QUESTION__

Which endpoint types does AWS Global Accelerator support, and does it preserve the client's IP address?

__ANSWER__

Supported endpoint types:
- Elastic IP addresses.
- EC2 instances.
- Application Load Balancers (ALB).
- Network Load Balancers (NLB).

ALB and NLB endpoints can be public or private.

Global Accelerator supports client IP address preservation, except for Elastic IP endpoints.

__QUESTION_END__

## Question 190

__QUESTION__

What are the performance, availability and security benefits of AWS Global Accelerator?

__ANSWER__

**Performance:**
- Uses the AWS global network.
- Routes traffic through nearby edge locations.
- Provides low-latency routing.

**Availability:**
- Monitors endpoint health.
- Automatically fails over to healthy endpoints.
- The instructor states that failover can happen in less than one minute.
- Does not require DNS changes or waiting for TTL expiration.

**Security:**
- Uses two static Anycast IP addresses that can be allowed in firewalls.
- Integrates with AWS Shield for DDoS protection.

__QUESTION_END__

## Question 191

__QUESTION__

What is the difference between traffic dials and endpoint weights in AWS Global Accelerator?

__ANSWER__

- Traffic dials: Control the percentage of traffic directed to an endpoint group in a particular Region.
- Endpoint weights: Control the relative distribution of traffic among individual endpoints within an endpoint group.

Traffic dials control Regional distribution; endpoint weights control distribution within a Region.

__QUESTION_END__

## Question 192

__QUESTION__

How can AWS Global Accelerator support blue-green deployments, canary deployments and Regional migrations?

__ANSWER__

Use traffic dials and endpoint weights.

- Blue-green deployments: Assign different weights to blue and green endpoints.
- Canary deployments: Send a smaller percentage of traffic to a new endpoint using weights.
- Regional migrations: Adjust traffic dials to move traffic from one Region to another.
- Regional failover: Set an impaired Region's traffic dial to 0% and direct traffic to a healthy Region.

__QUESTION_END__

## Question 193

__QUESTION__

__EXAM__ What is the difference between Amazon CloudFront and AWS Global Accelerator, and when should you choose each service?

__ANSWER__

**Amazon CloudFront:**
- A content delivery network (CDN).
- Caches and delivers content from edge locations.
- Suitable for static content such as images and videos, and dynamic content such as APIs and websites.

**AWS Global Accelerator:**
- Routes application traffic through the AWS global network.
- Does not primarily cache content at edge locations.
- Supports HTTP, TCP and UDP.
- Suitable for gaming, IoT using MQTT, VoIP, applications requiring static IP addresses, and fast Regional failover.

Choose CloudFront for content delivery and caching. Choose Global Accelerator for application traffic acceleration, static IP addresses and fast failover.

__QUESTION_END__

## Question 194

__QUESTION__

What are the nine web layer and application layer architectures compared in this lecture?

__ANSWER__

1. EC2 with an Elastic IP.
2. EC2 with Route 53.
3. ALB + Auto Scaling Group (ASG).
4. ALB + ECS on EC2.
5. ALB + ECS on Fargate.
6. ALB + Lambda.
7. API Gateway + Lambda.
8. API Gateway + AWS Service.
9. API Gateway + HTTP backend.

__QUESTION_END__

## Question 195

__QUESTION__

How does EC2 with an Elastic IP provide failover, and what are its advantages and limitations?

__ANSWER__

A primary EC2 instance serves traffic using an Elastic IP, while a second EC2 instance remains on standby. During a failure, the Elastic IP is moved to the standby instance.

Advantages:
- Quick failover.
- Clients continue using the same static IP address.
- Relatively cheap and simple.

Limitation:
- Does not scale horizontally because only one EC2 instance serves traffic at a time.

__QUESTION_END__

## Question 196

__QUESTION__

How does Route 53 provide DNS-based load balancing across EC2 instances, and what limitations does DNS TTL introduce?

__ANSWER__

Route 53 returns DNS A records that direct users to different EC2 instances. This distributes traffic through DNS responses.

Limitations:
- Clients may cache outdated DNS results.
- If an instance is terminated, some clients may continue trying to reach it until their cached DNS information expires.
- New instances may not receive their full share of traffic immediately because clients must re-resolve DNS.
- Health checks do not eliminate the delay caused by cached DNS results.

__QUESTION_END__

## Question 197

__QUESTION__

Why might a client need to perform another DNS query when using Route 53 for DNS-based load balancing?

__ANSWER__

If a hostname resolution result points to an unavailable EC2 instance, the client may need logic to force another DNS query and obtain updated DNS results so it can try another destination.

__QUESTION_END__

## Question 198

__QUESTION__

How does an ALB combined with an Auto Scaling Group distribute traffic and handle unhealthy EC2 instances?

__ANSWER__

Route 53 points to the ALB using an alias record. The ALB performs health checks and distributes traffic across EC2 instances managed by an Auto Scaling Group, typically across multiple Availability Zones.

The ALB does not send users to instances that are out of service.

__QUESTION_END__

## Question 199

__QUESTION__

Why can scaling an ALB + ASG architecture take several minutes, and how can an AMI help?

__ANSWER__

Scaling requires:
1. Starting the EC2 instance.
2. Running its user data bootstrap script.
3. Getting the instance ready to serve traffic.

An AMI that already contains the required configuration and application components can reduce startup time.

__QUESTION_END__

## Question 200

__QUESTION__

What are the ALB and EC2 scaling considerations in an ALB + ASG architecture?

__ANSWER__

- The ALB is elastic, but may not immediately handle sudden, massive traffic peaks. It may need to be pre-warmed when a large increase is expected.
- Overloaded instances may lose requests, requiring clients to retry.
- CloudWatch can be used to scale the ASG.
- Cross-zone load balancing can distribute traffic evenly across Availability Zones.
- The instructor suggests a CPU target utilization of approximately 40%–70%, depending on the application.

__QUESTION_END__

## Question 201

__QUESTION__

How does ALB + ECS on EC2 differ from ALB + ASG, and what is dynamic port mapping?

__ANSWER__

Instead of running the application directly on EC2 instances, the instances run Docker containers managed by ECS.

Dynamic port mapping allows multiple tasks of the same application to run on one EC2 instance, potentially maximizing instance utilization.

__QUESTION_END__

## Question 202

__QUESTION__

Why can scaling ECS on EC2 be difficult?

__ANSWER__

Two scaling mechanisms must be coordinated:
1. Auto Scaling Group scaling for the EC2 instances.
2. ECS service auto-scaling for the tasks.

Separate scaling rules may be required for the EC2 infrastructure and the ECS service.

__QUESTION_END__

## Question 203

__QUESTION__

How does ALB + ECS on Fargate simplify scaling compared with ALB + ECS on EC2?

__ANSWER__

Fargate removes the need to manage EC2 instances and an Auto Scaling Group. ECS service auto-scaling manages the tasks, which are launched on the AWS network.

Because there is no need to launch an EC2 instance first, new capacity can become available more quickly.

__QUESTION_END__

## Question 204

__QUESTION__

In ALB + ECS on Fargate, which tier is serverless, and how does the instructor describe the ALB?

__ANSWER__

The application tier is serverless because it runs on Fargate.

The instructor describes the ALB as managed rather than serverless because it does not scale in the same way.

__QUESTION_END__

## Question 205

__QUESTION__

How does an ALB integrate with Lambda, and when is this architecture useful?

__ANSWER__

An ALB can use Lambda functions as target groups, exposing Lambda functions through HTTP or HTTPS.

It is useful when:
- A simple HTTP/HTTPS interface is needed without all API Gateway features.
- Lambda's automatic scaling is beneficial.
- Cost savings are important.
- A hybrid microservices architecture needs both ECS and Lambda.
- AWS WAF is needed in front of the ALB.

__QUESTION_END__

## Question 206

__QUESTION__

Why might ECS be recommended instead of Lambda when an application requires Docker containers?

__ANSWER__

Lambda uses specific runtimes or custom runtimes. When Docker containers are required, the instructor recommends using ECS instead.

__QUESTION_END__

## Question 207

__QUESTION__

What are the main features and scaling limits discussed for API Gateway + Lambda?

__ANSWER__

API Gateway + Lambda is fully serverless, scales automatically, and charges based on requests.

API Gateway features include:
- Authentication.
- Rate limiting.
- Caching.
- API keys.

The instructor identifies these soft limits:
- API Gateway: 10,000 requests per second.
- Lambda: 1,000 concurrent executions.

Both limits can be increased.

__QUESTION_END__

## Question 208

__QUESTION__

How can Lambda cold starts affect API Gateway + Lambda, and what service supports request tracing?

__ANSWER__

Lambda cold starts can add latency to some requests. Latency may become more noticeable when multiple services or architectures are chained together.

AWS X-Ray integrates with API Gateway to provide request tracing throughout the infrastructure.

__QUESTION_END__

## Question 209

__QUESTION__

Why is direct API Gateway integration with SQS preferable to using Lambda as an intermediary?

__ANSWER__

Instead of Client → API Gateway → Lambda → SQS, the recommended architecture is Client → API Gateway → SQS.

Direct integration:
- Reduces latency.
- Reduces cost.
- Avoids invoking Lambda.
- Does not consume Lambda concurrency capacity.
- Avoids maintaining custom Lambda code.
- Exposes the AWS service securely through API Gateway.

__QUESTION_END__

## Question 210

__QUESTION__

Which AWS services can API Gateway integrate with directly, and what payload limitation should be considered?

__ANSWER__

Examples include:
- Amazon SQS.
- Amazon SNS.
- AWS Step Functions.

API Gateway has a 10 MB payload limit, which can be problematic when using it as a proxy for S3.

__QUESTION_END__

## Question 211

__QUESTION__

When would you use API Gateway in front of an HTTP backend such as an ALB?

__ANSWER__

When an existing HTTP backend needs API Gateway features such as authentication, rate control, API keys, and caching.

The backend could be an on-premises server, an ALB, or a third-party HTTP service.

__QUESTION_END__

## Question 212

__QUESTION__

What is AWS Outposts, and what is its use case?

_hybrid cloud_

__ANSWER__

AWS Outposts is a fully managed service that provides AWS infrastructure, services, APIs, and tools through server racks installed in a customer's on-premises data center.

**Use cases:**
- Hybrid cloud environments where businesses want a consistent AWS experience across cloud and on-premises infrastructure.
- Low-latency access to on-premises systems.
- Local data processing when data must remain within the customer's data center.
- Data residency requirements.
- Gradual migration from traditional on-premises infrastructure to AWS.

__QUESTION_END__

## Question 213

__QUESTION__

What is an AWS Local Zone, and what are its use cases?

__ANSWER__

An AWS Local Zone extends an AWS Region into an additional geographic location, allowing selected AWS services to run closer to end users.

**Use cases:**
- Running latency-sensitive applications.
- Providing low-latency access to users in specific geographic locations.
- Deploying compute, storage, and database resources closer to users.
- Supporting applications that need faster access to local users, such as deploying an EC2 instance in Boston for users in Boston.

__QUESTION_END__
