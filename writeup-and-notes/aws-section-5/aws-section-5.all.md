# Section 5: Compute & Load Balancing - EC2

**Topic:** 54. EC2  
**Duration:** 10min  
**Section:** 5





## Notes

### EC2 Instance Types – Main ones

- R: applications that needs a lot of **[R]AM** – in-memory caches
- C: applications that needs good **[C]PU** – compute / databases
- M: applications that are balanced (think **“medium”**) – general / web app
- I: applications that need good local **I/O** (instance storage) – databases
- G: applications that need a **[G]PU** – video rendering / machine learning
- T2 / T3: **burstable** instances (up to a capacity)
- T2 / T3 - unlimited: **unlimited burst**

- Real-world tip: use https://www.ec2instances.info

**QUESTION**
What are the instance families? What does each mean (7)?
T2/T3, etc.
Hint "P" is an instance type family but not in this exam.
**ANSWER**

- R: applications that needs a lot of **[R]AM** – in-memory caches
- C: applications that needs good **[C]PU** – compute / databases
- M: applications that are balanced (think **“medium”**) – general / web app
- I: applications that need good local **I/O** (instance storage) – databases
- G: applications that need a **[G]PU** – video rendering / machine learning
- T2 / T3: **burstable** instances (up to a capacity)
- T2 / T3 - unlimited: **unlimited burst**

**QUESTION_END**

### EC2 - Placement Groups

- Control the EC2 Instance placement strategy using placement groups
- Group Strategies:
  - Cluster—clusters instances into a low-latency group in a single Availability Zone
  - Spread—spreads instances across underlying hardware (max 7 instances per group per
    AZ) – critical applications
  - Partition—spreads instances across many different partitions (which rely on different sets
    of racks) within an AZ. Scales to 100s of EC2 instances per group (Hadoop, Cassandra,
    Kafka)
- You can move an instance into or out of a placement group
  - Your first need to stop it
  - You then need to use the CLI (modify-instance-placement)
  - You can then start your instance

**QUESTION**
What are the three EC2 placement strategies? What advantages?
**ANSWER**

- Group Strategies:
  - Cluster—clusters instances into a low-latency group in a single Availability Zone
  - Spread—spreads instances across underlying hardware (max 7 instances per group per
    AZ) – critical applications
  - Partition—spreads instances across many different partitions (which rely on different sets
    of racks) within an AZ. Scales to 100s of EC2 instances per group (Hadoop, Cassandra,
    Kafka)

**QUESTION_END**

**QUESTION**
**EXAM** how to move an instance from one placement group to another?
**ANSWER**

- You can move an instance into or out of a placement group
  - Your first need to stop it
  - You then need to use the CLI (modify-instance-placement)
  - You can then start your instance

**QUESTION_END**

### Placement Groups Cluster (3:25)

> Same Rack, Same AZ, All the eggs in the same basket

- **Pros**: Great network (10 Gbps bandwidth between instances with Enhanced Networking enabled - recommended)
- **Cons**: If the rack fails, all instances fails at the same time
- Use case:
  - Big Data job that needs to complete fast
  - Application that needs extremely low latency and high network throughput

### Placement Groups Spread (4:18)

- **Pros**:
  - Can span across Availability Zones (AZ)
  - Reduced risk is simultaneous failure
  - EC2 Instances are on different physical hardware
- **Cons**:
  - Limited to 7 instances per AZ per placement group
- **Use case**:
  - Application that needs to maximize high availability
  - Critical Applications where each instance must be isolated from failure from each other

> Safest deployment/placement strategy

### Placements Groups Partition

- Up to 7 partitions per AZ
- Up to 100s of EC2 instances
- The instances in a partition do not share racks with the instances in the other partitions
- A partition failure can affect many EC2 but won’t affect other partitions
- EC2 instances get access to the partition information as metadata
- Use cases: HDFS, HBase, Cassandra, Kafka

### EC2 Instance Launch Types

- **On Demand** Instances: short workload, predictable pricing, reliable
- **Spot Instances**: short workloads, for cheap, can lose instances (not reliable)
- **Reserved**: (MINIMUM 1 year)
  - Reserved Instances: long workloads
  - Convertible Reserved Instances: long workloads with flexible instances
  - Highest to lowest discount: All Upfront payment, Partial Upfront payment, no Upfront
- **Dedicated Instances**: no other customers will share your hardware
- **Dedicated Hosts**: book an entire physical server, control instance placement
  - Great for software licenses that operate at the core, or CPU socket level
  - Can define host affinity so that instance reboots are kept on the same host

**TODO** He says repeated "Up to 7 per AZ" where does this limit come from

**QUESTION**
What are the various "Launch Types"(5)? What are the advantages of each?
**ANSWER**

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

**QUESTION_END**

### EC2 Graviton (7:14)

- AWS Graviton Processors deliver the best price performance
- Supports many Linux OS, Amazon Linux 2, RedHat, SUSE, Ubuntu
- **Not available for Windows instances**
- `Graviton2` – 40% better price performance over comparable 5th
  generation x86-based instances
- `Graviton3` – Up to 3x better performance compared to Graviton2
- Use cases: app servers, microservices, HPC, CPU-based ML, video
  encoding, gaming, in-memory caches,

### EC2 included metrics (8:04)

- `CPU`: CPU Utilization + Credit Usage / Balance
- `Network`: Network In / Out
- `Status Check`:
  - Instance status = check the EC2 VM
  - System status = check the underlying hardware
- `Disk`: Read / Write for Ops / Bytes (only for instance store)

- RAM is NOT included in the AWS EC2 metrics (**EXAM**)

**QUESTION**
What are the EC2 Metrics (4)? What is one thing that is not a metric that you would expect? One metric is valid only for Instance Store instances?
**ANSWER**

- `CPU`: CPU Utilization + Credit Usage / Balance
- `Network`: Network In / Out
- `Status Check`:
  - Instance status = check the EC2 VM
  - System status = check the underlying hardware
- `Disk`: Read / Write for Ops / Bytes (**only for instance store** otherwise you get these metrics directly)

- RAM is NOT included in the AWS EC2 metrics (**EXAM**)

**QUESTION_END**

### EC2 Instance Recovery (8:40)

- Status Check:
  - Instance status = check the EC2 VM
  - System status = check the underlying hardware

- Recovery: Same Private, Public, Elastic IP, metadata, placement group

**QUESTION**
With instance recovery, what instance properties are restored?
**ANSWER**

- Recovery: Same Private, Public, Elastic IP, metadata, placement group

> I think AMI is missing from this list

**QUESTION_END**

# ---

**QUESTION**
**ANSWER**

**QUESTION_END**

![Alt text](image-url.jpg "Optional title")

[Slide 1, page-185.pdf]
So there is this concept in AWS that's

becoming more and more common and something

that the exam will test you on.

Which is called High Performance Computing or HPC.

So the cloud is the perfect place

to perform High Performance Computing.

Why, because you can create a very

high number of resources in no time.

And you can speed up the time

to results by adding more resources.

And you only pay for what you've used.

Once you're done you can destroy the entire

infrastructure and not be billed a single dime.

So, the idea here is that we can have

an extremely high number of instances performing

computations for us and then be done with it.

And just pay for what we used.

This is perfect, this is a great

use case for the cloud and something

that AWS is encouraging you to do more and more.

So why would use HPC?

Well to perform genomics, computational chemistry,

financial risk modeling, weather prediction,

machine learning, deep learning,

autonomous driving and so on.


So the question is, what services

in AWS will help us perform HPC? Let's have a look.


[Slide 2, page-186.pdf]



So the first category is how do we manage the data

and how do we transfer the data into AWS?

The first one is going to be Direct Connect

to move data gigabytes per second of data

into the cloud over a private secure network.

So we've seen this in details.

And then we have DataSync where we have to install

the DataSync agents and they will help us move

large amount of data between on-premise NFS

or SMB systems into S3, EFS or FSx for Windows.

Okay this makes sense.

[Slide 3 page-187.pdf]

Now what about compute and networking? Very important.

The first one is obviously our EC2 instances.

We have CPU optimized or GPU optimized instances

based on the type of computations we're trying to do.

We can also leverage Spot Instances or Spot Fleets

for huge cost saving and Auto Scaling to automatically

scale our fleet based on the computation we're doing.

Finally, if our EC2 instances need to talk to one another

and perform some computation in a distributed fashion.

Then, using an EC2 placement group of type _cluster_

is great to get the best network performance.

In which case we have a low latency

10Gbps network in this example.

And for the _cluster placement group_ everything

is on the same rack, everything is on the same AZ.


[Slide 4 page-188.pdf]

Okay. Next, how can we go even further to improve

the performance of our EC2 instances?

The first one is __EC2 enhanced networking also called SR-IOV__.

And this gives you higher bandwidth,

higher PPS which is packet per second and lower latency.

And how do we get this EC2 enhanced networking?

The option one, which is the most recent

and popular is called an __Elastic Network Adapter__.

And this delivers you a network

speed of up to 100Gbps __EXAM__.

__This is something you have to know going into the exam__.

So ENA is for EC2 enhanced networking,

and gives you a higher bandwidth.

Higher packets per second and lower latency.

Option number two is to use this very

complicated things from Intel called 82599VF

and that gives you up to 10Gbps.

And that was to be the old ENA so it's legacy

but I'm still including it here just in case this comes

up in the exam and you see it you know what it is.

So, both these things the ENA and the Intel

allow you to get EC2 enhanced networking on your instance.

But you can push this a step further.

And using the __Elastic Fabric Adapter or EFA__.

And this is an improved ENA dedicated

for HPC for high performance computing.

And it only works for Linux.

And it's great when you have inter-node communication,

or tightly coupled workloads.

So think about distributed computation.

Why, because it's going to leverage something

called MPI the Message Passing Interface standard.

And this standard __will bypass the underlying Linux OS to provide even lower-latency and more reliable transport__.

So think of it as like if you have a Linux instance

and you're performing tightly coupled workloads

then using an EFA will bypass the OS

and provide you even higher network performance.

__So it is quite common in the exam that you will be asked to differentiate between an ENA, an EFA, or ENI or something else__.

And so this is good that we're seeing this right now,

you need to make sure to understand

this concept very very clearly.

Okay, so we have transferred the data,

we're computing over the data and we've configured

our network, but how do we store the data?


[Slide 5, page-189.pdf]

So, multiple choice.

We can use the  instance-attached storage,
- so we could be __EBS and this can scale up to 256,000 IOPS with IO2 Block Express__.

- It could be an __instance store__, and we've seen this can scale to millions of IOPS. And it's linked to the EC2 instance so it's on a hardware it's going to be lower latency,

but we can lose it if we lose our instance.

Then we can use 

network storage such as 
- Amazon S3 to store large blob of data. It's not a file system it's to store large objects Or 

- EFS where the IOPS is going to be scaled based on the total size of your file system. Or we can use a provisioned IOPS mode on EFS to get higher IOPS But we've seen there's a file system that's dedicated to HPC, which was called 

- FSx for Lustre. And Lustre was for Linux and Cluster. It's going to be HPC optimized, gives you millions of IOPS and in the backend it's backed by S3.

So lots of options again.

[Slide 6 page-190.pdf]

Finally, how about automation and orchestration?

The first thing will be to use __AWS Batch__

which is, as the name indicates,

a support service to perform multi-node

parallel jobs and enables you to run jobs

that span multiple EC2 instances.

They're batch jobs, and it's very easy to schedule

these jobs and launch the EC2 instance accordingly.

They will be managed by the Batch service,

so __Batch is a very popular choice for HPC__.

Or we can use something called __AWS ParallelCluster__

which is an open source cluster

management tool to deploy HPC on AWS.

It's configurable with text files

and it automates the creation of VPC,

subnets, clusters types and instance types.

And this is something,

an option and again you can see in the exams.

So to summarize, HPC is something

that comes up more and more in the exam.

And it's not a service,

it's a combination of service and different options.

And you need to make sure you understand

all of those to maximize the potential

of computation within AWS.

And I hope that for this, this lecture was helpful.

All right, that's it, I will see you in the next lecture.




__QUESTION_START__

HPC Data Transfer. What are the 2 main categories
 
__QUESTION_ANSWER__
- Direct Connect
- DataSync where we have to install the DataSync agents and they will help us move large amount of data between on-premise __NFS or SMB systems into S3, EFS or FSx for Windows__.
__QUESTION_END__


__QUESTION_START__
HPC Compute. What are the two factors to consider (one is really obvious)
__QUESTION_ANSWER__
- EC2 instances.
--  CPU Optimized (CPU optimized or GPU)
--  Spot Instance (Spot Instances or Spot Fleets) cost saving and Auto Scaling

- EC2 placement group of type _cluster_ (great to get the best network performance, so low latency, 10Gps for example). Everything is on the same rack.


__QUESTION_END__


__QUESTION_START__
What is "SR-IOV"
__QUESTION_ANSWER__
SR-IOV stands for Single Root I/O Virtualization.

It's a hardware-based virtualization technology that allows a single physical network interface card (NIC) to appear as multiple virtual NICs, allowing multiple EC2 instances to share the physical network hardware with improved performance and lower latency.

Probably not on the exam but good to know
__QUESTION_END__


__QUESTION_START__
HPC Compute and Networking.  This is less about transfer but more about network interfacing.

What are the two options and their advantages/limitations.

__EXAM__

__QUESTION_ANSWER__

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


 __QUESTION_START__
So it is quite common in the exam that you will be asked to differentiate between an ENA, an EFA, or ENI.
What is ENA, EFA, ENI.  (Think HPC Network interface).

__QUESTION_ANSWER__

- ENI stands for Elastic Network Interface.
-  Standard EC2 Interface
- ENA - Elastic Network Adapter (ENA) up to 100 Gbps
-  Better performing
- EFA - Elastic Fabric Adapter (EFA)
-  Best performing

__QUESTION_END__



__QUESTION_START__
What are the storage options for HPC.  Kinda of a trick question as its not specific to HPC.

What is the best HPC option? 

__QUESTION_ANSWER__

- Instance-attached storage:
 - EBS: scale up to 256,000 IOPS with io2 Block Express
 - Instance Store: scale to millions of IOPS, linked to EC2 instance, low latency

- Network storage:
 - Amazon S3: large blob, not a file system
 - Amazon EFS: scale IOPS based on total size, or use provisioned IOPS
 - Amazon FSx for Lustre:
 - HPC optimized distributed file system, millions of IOPS Backed by S3


__QUESTION_END__


__QUESTION_START__
What are the options for HPC Automation and Orchestration?
__QUESTION_ANSWER__

- AWS Batch
 - AWS Batch supports multi-node parallel jobs, which enables you to run single jobs that span multiple EC2 instances.
 - Easily schedule jobs and launch EC2 instances accordingly

- AWS ParallelCluster
 - Open source cluster management tool to deploy HPC on AWS
 - Configure with text files
 - Automate creation of __VPC, Subnet, cluster type and instance types__

__QUESTION_END__


__QUESTION_START__
What are the main aspects of HPC.

This is not likely an exam question but rather good overview/context for the other questions that may come up

__QUESTION_ANSWER__


- Data Management & Transfer (internode transfer/ec2 data share)
- Compute and Networking
- Storage
- Automation and Orchestration

__QUESTION_END__

[Slide 1, page-191.pdf]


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

__TODO_START__
Try to set-up ASG.  We would have to look at the metrics available because CPU utilization of xx% will be difficult.   But we want to understand the metrics available to us.
__TODO_END__

__QUESTION_START__
What are the three (3) ASG - Dynamic Policy Types?

When how to use each? During business hours we know we need...?

__QUESTION_ANSWER__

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


[Slide 2, page-192.pdf]
- Predictive scaling: Continuously forecast load and schedule scaling ahead
 - Learn daily/ weekly cycles from history (min 24 hours, up to 14 days)
 - Start in forecast only mode: check the forecast before it scales
 - Pre-launch: instances start N minutes before the forecast (boot time)
 - Combine with target tracking for unexpected spikes

__QUESTION_START__
What is Predictive scaling and how/why is it reasonable safe?
__QUESTION_ANSWER__

- Predictive scaling: Continuously forecast load and schedule scaling ahead
 - Learn daily/ weekly cycles from history (min 24 hours, up to 14 days)
 - Start in forecast only mode: check the forecast before it scales
 - Pre-launch: instances start N minutes before the forecast (boot time)
 - Combine with target tracking for unexpected spikes

__QUESTION_END__


__QUESTION_START__
What are the two main types of Auto Scaling
__QUESTION_ANSWER__

Dynamic and Predictive

Dynamic is based on some metrics or schedule.  Where predictive looks at current/past behavior and forecast expected behavior. 
__QUESTION_END__

[Slide 3, page-193.pdf]

Good metrics to scale on:
- CPUUtilization: Average CPU utilization across your instances
- RequestCountPerTarget: to make sure the number of requests per EC2 instances is stable
- Average Network In / Out (if you’re application is network bound)
- __Any custom metric (that you push using CloudWatch)__



[Slide 4, page-194.pdf]

Auto Scaling – Good to know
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

__QUESTION_START__
AutoScaling
What are: 
- Lifecycle Hooks
- INstance scale-in protection
- how to upgrade AMI
__QUESTION_ANSWER__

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


__TODO_START__

When playing with Autoscaling review in depth the __Instance scale-in protection__

__TODO_END__


[Slide 5, page-195.pdf]

Auto Scaling – Instance Refresh
- Goal: update launch template and then re-creating all EC2 instances
- For this we can use the native feature of Instance Refresh
- Setting of minimum healthy percentage
- Specify warm-up time (how long until the instance is ready to use)


[Slide 6, page-196.pdf]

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



__QUESTION_START__
What are the 9 ASG processes?
__QUESTION_ANSWER__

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

[Slide 7, page-197.pdf]
Auto Scaling – Health Checks
- Health checks available:
- EC2 Status Checks
- ELB Health Checks (HTTP)
- Custom Health Checks – send instance’s health to an ASG using AWS CLI or AWS SDK (set-instance-health)

- ASG will launch a new instance after terminating an unhealthy one

- Make sure the health check is simple and checks the correct thing

- Grace Period: time before the new instance can be marked unhealthy (default 300)

__TODO_START__
Implement AutoScaling Instance Refresh.
Understand the whole process(es).  "instance refresh" is just a process in ASG that can be used to upgrade AMI.

Understand and demonstrate health check failure.  Can send from instance or ELB health or EC2 health

__TODO_END__


----------------
__TODO_START__
__TODO_END__

__QUESTION_START__
__QUESTION_ANSWER__
__QUESTION_END__

[Slide 6, page-198.pdf]

__EXAM__ __SOLUTION_ARCHITECTURE__

How to update an application in an auto-scaling group.


Option 1
Update the launch template (v1 -> v2) and increase capacity
new instances will have v2, older will have v1.
we can test the application and when done reduce capacity (I assume will take done v1, doubt it, may have to manually kill).  During the transition traffic goes to any v1 or v2

Option 2
Create a second target group, second ASG,  At the ALB level we can split between ASG/Target Group.  This allows for controlled traffic flow.  Verify at 10%, 50%, 100%..  It's nice because client only sees the one ALB


Option 3
Create second ALB, ASG.  Use R53, create weight record to send traffic to the different ALBs.  This requires clients to be well behaved, therefore we have need to migrate slowly.. risk that client's don't respect DNS/TTL.  This is good for improved testing.. We can test at the ALB, load testing etc.  

What is the difference between ASG and Target group?


__QUESTION_START__
What are the three options for updating ASG instances, the pros and cons?

Its likely the exam with give use case and you will have to choose which is best.
__QUESTION_ANSWER__

Option 1
Update the launch template (v1 -> v2) and increase capacity
new instances will have v2, older will have v1.
we can test the application and when done reduce capacity (I assume will take done v1, doubt it, may have to manually kill).  During the transition traffic goes to any v1 or v2

Option 2
Create a second target group, second ASG,  At the ALB level we can split between ASG/Target Group.  This allows for controlled traffic flow.  Verify at 10%, 50%, 100%..  It's nice because client only sees the one ALB


Option 3
Create second ALB, ASG.  Use R53, create weight record to send traffic to the different ALBs.  This requires clients to be well behaved, therefore we have need to migrate slowly.. risk that client's don't respect DNS/TTL.  This is good for improved testing.. We can test at the ALB, load testing etc.  

__QUESTION_END__

__QUESTION_START__
What are the three options for updating ASG instances, the pros and cons?

Its likely the exam with give use case and you will have to choose which is best.

__QUESTION_ANSWER__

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

## **Quick comparison**

| Feature                | Option 1 | Option 2    | Option 3               |
| ---------------------- | -------- | ----------- | ---------------------- |
| Infrastructure         | Same ASG | Two ASGs    | Two ASGs + ALBs        |
| Traffic control        | Limited  | ALB weights | DNS weights            |
| Single client endpoint | Yes      | Yes         | One DNS name, two ALBs |
| Rollback               | Moderate | Easy        | Potentially delayed    |
| Isolation              | Low      | Moderate    | High                   |
| Cost                   | Lowest   | Medium      | Highest                |

**Exam takeaway:**

- **Option 1:** Rolling update – simplest, but versions coexist in the same ASG.
- **Option 2:** ALB weighted routing – controlled migration with a single ALB.
- **Option 3:** Route 53 weighted routing – independent environments, but DNS caching makes traffic shifting less predictable.

One important distinction: Option 2 and Option 3 are both Blue/Green deployment strategies. Option 2 shifts traffic at the application load balancer; Option 3 shifts traffic at DNS resolution.

Price varies by AZ.



# EC2 Spot Instances

EC2 Spot Instances allow you to get discounts of up to 90% compared to On-Demand.

## How Spot Instances Work

You define a maximum Spot price, and you're going to get the EC2 instance as long as the current Spot price is below your maximum. AWS determines that Spot price based on supply and demand.

As long as the current Spot price is less than your maximum, then you're going to get the instance. But if supply and demand vary and capacity varies, then the Spot price may go up.

If the Spot price goes over your maximum price, then you can choose to either stop or terminate your Spot Instance, and you have a two-minute grace period. This is where you can cleanly shut down your application, save your files, and so on.

Spot Instances are great for batch jobs, data analysis, or any kind of workload that is resilient to failure. But you should not use them for critical jobs or databases because they can be reclaimed by AWS very quickly and you can lose them.

## Spot Price Example

This is an example for m4.large for a duration of three months in us-east-1.

As we can see, the price varies based on the AZ. So if you have 1A, 1B, 1C, etc., you have a different price, and the price can vary over time.

If you define your user maximum price at this dotted black horizontal line, then as long as the price is underneath that black line, we get an instance. As long as it's above it, we lose, terminate, or stop that instance.

As we can see, the Spot price is quite lower than the On-Demand price.

If your user-defined maximum price is very high, then you will never lose your Spot Instance based on this graph. But if it's quite low, for example, where it is right now, there's a chance that sometimes the price is going to be higher than what you want and sometimes it's going to be lower than what you need.

It depends on how you want to bid. The idea with Spot Instances is that you want to define a maximum price that you're comfortable with economically, but at the same time, make sure that if you lose your Spot Instance, then you haven't lost your data and so on.

# Spot Fleets

Spot Fleets are the ultimate way to save money.

Spot Fleets provide a way to define a set of Spot Instances and optionally On-Demand Instances. That's why it's called a fleet.

The Spot Fleet will try its best to meet the target capacity with the price constraints you defined.

It will launch from possible launch pools. These can have different instance types, different operating systems, and different Availability Zones.

You're going to define multiple launch pools: multiple instance types, multiple everything. Then the fleet will choose the best and most appropriate launch pool for you.

When your Spot Fleet either reaches your budget or reaches the capacity you wanted, then it will stop launching instances.

## Spot Fleet Allocation Strategies

You define a strategy to allocate Spot Instances in your Spot Fleet. This is something to remember.

**1. Lowest Price**

This is going to be the most popular one going into the exam. The Spot Fleet will launch instances from the pool that has the lowest price, which gives you a lot of cost optimization.

This is a great option if you have a very short workload.

**2. Diversified**

The Spot Instances will be distributed across all the pools that you have defined. This is great for availability and long workloads because if one pool goes away, then your other pools are still active.

**3. Capacity Optimized**

You have a pool with the optimal capacity for the number of instances you want.

**4. Price Capacity Optimized**

This first chooses the pool with the highest capacity available and then selects within that the one that has the lowest price. This is the best choice for most workloads.

## Spot Fleet Summary

Spot Fleets can be complicated, but what you have to remember is that using a Spot Fleet, you're able to define multiple launch pools, multiple instance types, and you're just interested in raw power.

If you use the lowest price strategy for Spot Fleets, then the Spot Fleet will automatically request the Spot Instances with the lowest price for us.

Spot Fleets give us extra savings based on Spot Instances because they're smart enough to choose the right Spot Instance pool to allow us to get the maximum amount of savings.

## Spot Instances vs. Spot Fleets

You need to understand the difference between doing a very simple Spot Instance request, where you know exactly the type of instance you want and the AZ you want, versus using a Spot Fleet and saying: "You can choose all these instance types and all these AZs, and what I need from you is to give me the lowest price," for example.

That's hopefully giving you a lot of insights into how Spot Fleets and Spot Instances are different.


__QUESTION_START__

What happens when the Spot price exceeds your maximum bid price, and what grace period is provided?

__QUESTION_ANSWER__
AWS can reclaim the Spot Instance. You can choose to stop or terminate it, and AWS provides a two-minute grace period to shut down applications and save data.

__QUESTION_END__

__QUESTION_START__

What are the four Spot Fleet allocation strategies, and what is the primary advantage of each?

__QUESTION_ANSWER__
- Lowest Price: Selects the cheapest pool; best for short workloads and cost savings.
- Diversified: Distributes instances across pools; improves availability.
- Capacity Optimized: Selects pools with optimal available capacity.
- Price Capacity Optimized: Prioritizes pools with the best available capacity, then considers price; recommended for most workloads.

__QUESTION_END__

__QUESTION_START__

What is the main difference between a Spot Instance request and a Spot Fleet?

__QUESTION_ANSWER__
A Spot Instance request specifies the particular instance type and Availability Zone. A Spot Fleet allows multiple instance types and Availability Zones (launch pools) and automatically selects appropriate pools to meet capacity and pricing requirements.

__QUESTION_END__

# Amazon ECS (Elastic Container Service)

## 1. Docker Overview

First, what is Docker? Docker is at the center of ECS.

Docker is a software development platform used to deploy apps. Apps are packaged in containers.

These containers have the specificity that they can be run on any operating systems. So apps will run the same way, regardless of where they're run.

That means that any machine can run Docker container, there will be no compatibility issues, and you will have predictable behavior. That means less work. They're easier to maintain, and it works with any language, any operating system and any technology.

Thanks to this, we can control how much memory and CPU will be allocated to each container. And then that allows our container to use just the right amount of resources.

These containers can be scaled up and down very quickly within seconds, thanks to the Docker management system.

They are therefore, for running applications, more efficient than virtual machines.

## 2. Container Management on AWS

Docker container management on AWS can take several forms. We need a container management platform.

- **ECS:** Amazon Elastic Container Service, which is Amazon's own container platform.
- **EKS:** Amazon Elastic Kubernetes Service. This is Amazon's managed version of Kubernetes. Kubernetes is open source software that's widely accepted for managing Docker containers.
- **Fargate:** Amazon's own serverless container platform. It works equally well with ECS and EKS.

## 3. ECS Use Cases

ECS use cases include:

- Running microservices.
- Running multiple Docker containers on the same machine.
- Service discovery features to enhance communication between microservices.
- Direct integration of ECS containers with the Application Load Balancer and Network Load Balancer.
- Auto Scaling capabilities.
- Batch processing or scheduled tasks.

You can schedule ECS tasks to run on-demand on reserved or Spot Instances.

ECS is also helpful when migrating to the cloud because you first Dockerize your applications running on premises, and then move these Docker containers to run on Amazon ECS.

## 4. ECS Core Concepts

Concepts you need to know for Amazon ECS:

- **ECS Cluster:** A logical grouping of EC2 instances.
- **ECS Service:** Defines how many tasks should run and how they should be run.
- **Task Definition:** Defines the JSON-formatted definition of the task to tell ECS how to run a Docker container. This includes the image name, CPU, RAM, etc.
- **ECS Task:** An instance of a task definition running within a service. The ECS task is actually running Docker containers.

## 5. ECS Architecture and IAM Roles

You have two types of roles.

**EC2 Instance Profile**

The EC2 instance profile is used by the EC2 instance that will be managed by the ECS cluster.

This EC2 instance is going to make API calls to the ECS service, send logs, etc.

To make sure that EC2 instances are part of an ECS cluster, we need to define an EC2 instance profile that allows our EC2 instances to be registered to the ECS service, and also send logs to the CloudWatch Logs service.

**ECS Task IAM Role**

For each ECS task, we can attach an ECS task IAM role, which allows each task to have a specific role.

These roles allow the task to make API calls to Amazon S3, DynamoDB, and so on.

### ECS Architecture Example

We have a cluster, an EC2 instance, and we run a service-A.

To run service-A, we first need to provide a task definition. When this task definition is instantiated, we get containers running on the EC2 instance for that specific service.

It's possible to scale the number of EC2 instances we have. We can add one here and one there. The service may place ECS tasks onto these EC2 instances.

Because we have multiple EC2 instances, we can also have an Auto Scaling group that manages these EC2 instances.

In case my services and tasks within my services need to access, for example, Amazon S3 buckets, then we need to make sure to provide the task IAM role for my task within my service.

If you wanted to have a second service within your ECS cluster, you could, as well as a third and a fifth, etc.

Each service will have different tasks, and they will be placed across your available EC2 instances if there is space for them.

## 6. IAM Roles for ECS

The idea is that you have an EC2 instance and it has an ECS agent on it that's run by Docker.

### EC2 Instance Profile

This is used only, of course, if you have an EC2 launch type.

It is used by the ECS agent to register the instance and talk to the ECS service.

### Task Execution Role

This role is going to be used by ECS or Fargate to start the task.

That means that you want to be able to:

- Pull the image from ECR.
- Send the logs.
- Fetch secrets.

### Task Role

We have a couple of tasks, but we need them to have roles.

Why? Because sometimes the code in your application is going to make API calls to external services within AWS, such as Amazon S3 or DynamoDB.

You can have one task role per task definition.

All these roles together are something you're supposed to be able to differentiate and understand their differences.

**As a final rule of thumb: never put your access keys in containers.** That's why you have IAM roles to do all these things.

## 7. ECS Integration with Parameter Store and Secrets Manager

The idea is that all this sensitive data can be injected into containers as environment variables.

We can use either the SSM Parameter Store or Secrets Manager to store this sensitive data, and then we just reference it in the container definition.

### How It Works

We have a secret, for example, in Secrets Manager, and we have an API key or parameter in the Parameter Store.

Our ECS task is going to have a task execution role and a task role.

The task execution role is going to be for the boot. So, it's going to be able to allow the boot of your ECS task to get the secret out of Secrets Manager and decrypt it by using the KMS decrypt operation for the CMK the secret was encrypted with.

It can also pull the API key directly from the Parameter Store and inject those as environment variables in the ECS task at runtime.

Thanks to the code you put in your container, and thanks to the task role, the task will be able to connect, for example, to RDS or access any API key and so on.

The idea with this integration is that the secrets are never written directly as environment variables in the task definition. They're just references.

This is done automatically for you for pulling them at boot time.

## 8. ECS Integration with Application Load Balancer (Dynamic Port Mapping)

Amazon ECS has a great integration with an Application Load Balancer.

This is called the **dynamic port mapping** feature, which allows us to run multiple instances of the same application, the same Docker container, on the same EC2 instance.

The ALB, even though each container will have a different mapping port, is able to find the right port on your EC2 instance and map it to the load balancer.

### Example

We have an ECS cluster running one service, and we have four tasks across two EC2 instances.

Each EC2 instance has two of the same task.

We have a user accessing our application through our load balancer.

Each ECS task is going to get a different port.

The first ECS task is going to get one port, and the Application Load Balancer is smart enough to find this port, thanks to the dynamic port mapping feature.

The second ECS task is going to get a different port, but the ALB is smart enough to find it as well, and so on.

Even though the port is not stable across all my ECS tasks, because the ECS service is mapped to the ALB, this dynamic port mapping feature comes in and the ports are mapped gracefully.

### Use Cases and Benefits

- **Increased resiliency:** Even if you're running on one EC2 instance, you can have multiple Docker containers running on it.
- **Maximize utilization:** You're going to maximize the utilization of your CPU and your cores on your EC2 instance.
- **Rolling upgrades:** You can perform rolling upgrades because now you have many Docker containers (ECS tasks) on one instance. Therefore, you can take them down one by one without impacting your overall app uptime.

## 9. ECS with Fargate

We've seen ECS with EC2 instances. We have to provide EC2 instances ahead of time to run ECS tasks on them.

But it is possible for you to launch Docker containers on Fargate.

With Fargate, we do not provision the infrastructure. There are no EC2 instances to manage. Instead, it's all serverless.

We don't even know or see that there is some background hardware.

### How Fargate Works

The Fargate service runs on ECS, and you can submit Docker containers to the Fargate service.

The ECS tasks on Fargate are going to be created automatically without you having to think about EC2 instances at all.

You just create task definitions and then specify how much CPU and RAM you need per task, and then they will be created for you.

If you need to scale, just increase the number of tasks.

You don't need to manage any EC2 instances in the backend, which makes it a very convenient way of running ECS services.

## 10. Task Networking for Amazon ECS

We have the **bridge mode**, and this is important when you have an EC2 instance to launch your tasks on.

### Bridge Mode

The idea is that your tasks are going to share the EC2 instance's ENI and security group.

That means that both tasks are going to use the same network interface.

How do you get access to these tasks?

You have port mappings. If you have an ALB connected to your ECS tasks running in bridge mode, it's going to be smart and use dynamic host ports with ALB to route traffic to your different tasks running on the same EC2 instance.

### AWS VPC Mode (awsvpc)

You also have another networking mode called AWS VPC.

In this case, each task is going to get its own:

- ENI.
- Private IP.
- Security group.

That means that everything is going to be visible in the VPC Flow Logs.

This mode is compatible with EC2 instance mode or Fargate.

For Fargate, this is actually the only kind of networking mode that you have.

Remember, in this case, each task is going to get its own network interface.

### Host and None Modes

If you have host, you use the instance network.

None means no network.

### Exam Consideration

If the exam is asking you to get per-task security groups for your ECS tasks, think that the networking mode has to be AWS VPC.

## 11. ECS Service Auto Scaling

For Amazon ECS, we have service Auto Scaling.

This allows you to automatically increase or decrease the desired number of tasks of your service.

The ECS service is going to leverage the AWS Application Auto Scaling service.

As a general fact, CPU and RAM are tracked as metrics in CloudWatch at the ECS service level.

Therefore, we can set up:

- **Target Tracking:** Scale based on the target value of a specific CloudWatch metric.
- **Step Scaling.**
- **Scheduled Scaling.**

Just like you would do for an ASG, but this time for an ECS service.

### ECS Auto Scaling with EC2 vs. Fargate

Even though you can Auto Scale your ECS service at the task level and it works really great, if that ECS service is not running on Fargate but is instead running on EC2 instances, then you need to make sure you also Auto Scale your EC2 instances to add more capacity to your ECS cluster.

Therefore, Fargate Auto Scaling is much easier to set up because it's serverless, and we don't need to think about the underlying resources to run your Auto Scaling.


__QUESTION_START__

In an ECS task, which networking mode provides each task with its own ENI, private IP address, and security group?

__QUESTION_ANSWER__
AWS VPC (awsvpc) networking mode.

__QUESTION_END__

__QUESTION_START__

What are the three IAM roles associated with ECS, and what is the primary responsibility of each?

__QUESTION_ANSWER__
- EC2 Instance Profile: Allows the ECS agent to register the EC2 instance with ECS and communicate with the ECS service.
- Task Execution Role: Used by ECS or Fargate to start tasks, pull images from ECR, send logs, and retrieve secrets.
- Task Role: Allows application code running inside the task to make AWS API calls, such as accessing S3 or DynamoDB.

__QUESTION_END__

__QUESTION_START__

For the AWS exam: If a question requires individual security groups for each ECS task, which networking mode should you choose, and why?

__EXAM__


__QUESTION_ANSWER__
AWS VPC (awsvpc) networking mode, because each task receives its own ENI and security group.

__QUESTION_END__


__TODO_START__
Use ECS to run a service and perform a task. 

Be careful of costs, consider the aws local thingy, forgetting the name.


ECS, How to make a call from a docker container to an AWS service (s3, rds)? Specifically what IAM roles are needed?

How do we get secrets from within task/service? What are the IAM requirements?


Understand how/what Dynamic Port Mapping works.  

Set up ALB to with ECS 

Understand the differences between networking modes
Understand Service Auto Scaling - this sounds like a significant overlap with Lambda.

Understand how/where application logging will go.  I assume we run an agent for whichever logging service?
__TODO_END__

Amazon ECS Service Connect
Amazon ECS Service Connect allows ECS services to discover and call each other reliably without requiring you to write networking code.
How it works
- ECS services are registered in an AWS Cloud Map namespace.
- Each service gets a short name, such as web or app.
- Services can communicate using those names, for example:
  - http://web
  - http://app
- You don't need to determine IP addresses or DNS names yourself; Cloud Map handles service discovery.
Traffic management
- ECS adds an Envoy proxy alongside each task.
- The proxy handles:
  - Retries
  - Timeouts
  - Outlier detection
- Traffic metrics are available in Amazon CloudWatch.
- No application code changes are required.
ECS Service Connect vs. VPC Lattice
- ECS Service Connect: Connects ECS services to one another.
- VPC Lattice: Supports service connectivity across mixed compute environments, such as ECS, EKS, Lambda, and EC2.
Key takeaway: Use ECS Service Connect when ECS services need to discover and communicate with each other by name. Use VPC Lattice when connectivity needs to span different compute services.

__QUESTION_START__

What is Amazon ECS Service Connect used for?
__QUESTION_ANSWER__
It allows ECS services to discover and communicate with each other reliably using short service names, without writing networking code.

__QUESTION_END__

__QUESTION_START__

What does the Envoy proxy do in Amazon ECS Service Connect?
__QUESTION_ANSWER__
It handles retries, timeouts, and outlier detection. Traffic metrics are available in Amazon CloudWatch.

__QUESTION_END__

__QUESTION_START__

What is the difference between ECS Service Connect and VPC Lattice?
__QUESTION_ANSWER__
ECS Service Connect connects ECS services. VPC Lattice supports service connectivity across mixed compute environments, including ECS, EKS, Lambda, and EC2.

__QUESTION_END__

So here is the list of some of the services

that are supported by AWS Application Auto Scaling,

and you do not need to remember this entire list,

but remember, for example, the most important ones.

For example, Aurora replicas can be managed

using this service, or DynamoDB table capacity,

as well as the global secondary indexes, can be managed.

The ECS service auto scaling can be managed too.

Lambda provisioned concurrency as well.

Of course, your auto scaling groups,

your spot fleets, and also custom resources.

So that's it for this lecture.

I hope you liked it, and I will see you in the next lecture.


__NOTE_START__

No cards/questions/todo as its' really simple.
__NOTE_END__

# Amazon Elastic Container Registry (ECR)

Amazon Elastic Container Registry (ECR) is used to store and manage Docker images on AWS.

There are two types of repositories:
- Private repositories
- Public repositories

A public repository of images is available at `gallery.ecr.aws`.

### ECR and ECS integration

An ECR repository stores Docker images, for example, images A and B. An ECS cluster can pull those images and use them to start containers.

The EC2 instance running the containers has a role that allows it to pull images from the ECR repository.

ECR is fully integrated with ECS for pulling Docker images. Access to ECR is controlled through IAM. If you encounter permission errors, check the IAM policies.

ECR includes several features:
- Vulnerability scanning
- Versioning
- Image tags
- Image lifecycle management

### Cross-region and cross-account replication

ECR private registries support both cross-region and cross-account replication.

Important details:
- Only images pushed after the replication rule is created will replicate.
- Existing images will not automatically replicate. You must re-push old images if you want them replicated.
- Registry policies are not copied during replication.
- Repository creation templates can be used to migrate those policies as well.

**Example architecture:**

1. CodeBuild builds Docker images.
2. CodeBuild registers and pushes the images to Amazon ECR.
3. ECR replicates the images into other regions if cross-region replication is configured.
4. ECS tasks in other regions can use those replicated images.

The advantage is that you don't need to rebuild images in every region. You can launch ECS tasks in multiple regions, supporting a global application.

### ECR image scanning

Amazon ECR supports image scanning to identify vulnerabilities in container images.

Scanning can be:
- Manual
- Automatic, using scan on push

With scan on push, an image is scanned whenever it is pushed into an ECR repository.

There are two types of scanning.

#### Basic scanning

Basic scanning looks for common vulnerabilities.

When an image is pushed into ECR:
1. ECR scans the image using its own scanning service.
2. Vulnerability findings can be sent as events to Amazon EventBridge.

#### Enhanced scanning

Enhanced scanning uses Amazon Inspector.

It looks beyond common CVEs and includes:
- Operating system vulnerabilities
- Programming language vulnerabilities

Enhanced scanning can happen:
- On push
- Continuously

Images can be rescanned when new CVEs or vulnerabilities appear.

You can also filter which repositories are scanned. For example, only the production repository might be continuously scanned.

Enhanced scanning can show which images are currently running on ECS or EKS, helping you prioritize which vulnerable images to fix and redeploy.

With enhanced scanning:
1. An image is pushed into ECR.
2. Amazon Inspector scans the image.
3. Findings can be sent to EventBridge.

In this case, Inspector is the service triggering the events, rather than ECR.

You can view scan results directly in the AWS console for both types of scanning.

### Preventing deployment of images with critical vulnerabilities

A solution architecture can use CodePipeline, CodeBuild, and ECR to prevent deployment of images with critical vulnerabilities.

The process:

1. CodeBuild builds an image and pushes it to Amazon ECR.
2. ECR performs a scan on push.
3. A new CodePipeline step, using CodeBuild, waits for the scan to complete.
4. CodeBuild reads the scan findings using the ECR API.
5. If critical or high-severity security findings are detected, the build fails and the pipeline stops.
6. If the image is clean, deployment can continue to ECS or EKS.

This requires writing code to check the ECR API and evaluate the scan findings.

### Central registry for multiple AWS accounts

A central registry allows multiple AWS accounts to use the same approved image without copying it into every account.

The architecture:

1. Create a shared services account within an AWS Organization.
2. Create one ECR registry in that account.
3. Use CodeBuild to build and scan images, then push them into the central ECR registry.
4. Create a resource-based repository policy.
5. Use the condition key `AWS:PrincipalOrgID` to allow principals from the organization to pull images.

Workloads in other accounts, including ECS tasks and EKS nodes, can then pull images from the central registry across accounts.

A registry policy is also needed to allow cross-account replication, including when replicating ECR images across accounts and regions.

__QUESTION_START__

What is Amazon ECR used for, and what are its two repository types? (think who can access them)
__QUESTION_ANSWER__
Amazon Elastic Container Registry stores and manages Docker images. It supports private and public repositories.

__QUESTION_END__

__QUESTION_START__

What is the difference between ECR basic scanning and enhanced scanning?
__QUESTION_ANSWER__
Basic scanning uses ECR's scanning service to identify common vulnerabilities. Enhanced scanning uses Amazon Inspector to identify operating system and programming language vulnerabilities, and supports continuous rescanning.

__QUESTION_END__

__QUESTION_START__

What is important to know about ECR cross-region and cross-account replication?
__QUESTION_ANSWER__
Only images pushed after the replication rule is created are replicated. Existing images must be re-pushed. Registry policies are not automatically copied.

__QUESTION_END__

__QUESTION_START__

How can a CodePipeline prevent deployment of container images with critical vulnerabilities?
__QUESTION_ANSWER__
After CodeBuild pushes an image to ECR, a pipeline step waits for the scan to complete and checks the findings through the ECR API. If critical or high-severity findings exist, the build fails and the pipeline stops.

__QUESTION_END__

__QUESTION_START__

How can multiple AWS accounts share a central ECR registry?
__QUESTION_ANSWER__
Create an ECR registry in a shared services account and configure a resource-based repository policy using the AWS:PrincipalOrgID condition to allow accounts in the organization to pull images.

__QUESTION_END__


__QUESTION_START__
What is the pattern for replication of ECR Imagine.  Specifically think account/organizations.
__QUESTION_ANSWER__

There will be a "shared services" account that handles the ECR and member accounts will use that to as the replication source
__QUESTION_END__


__TODO_START__
See if you can pull a node js container from the public repo.  Can I use them locally or only on AWS?

Better understand what basic scanning looks for.  Lectures says CVE, but for OS and/or programming langues?  The enhanced scanning says programming languages and OS, I guess the question is what are CVE? Common Vulnerability ???. 


How to prevent a vulnerable image from deploying (62/3:51)

__TODO_END__

# Amazon Elastic Kubernetes Service (EKS)

Amazon EKS stands for **Amazon Elastic Kubernetes Service**. It is a way to launch and manage Kubernetes clusters on AWS.

### What is Kubernetes?

Kubernetes is an open-source system for the automatic deployment, scaling, and management of containerized applications, usually Docker applications.

It is an alternative to Amazon ECS. Both have a similar goal: running containers, but they use very different APIs.

Key differences:
- ECS is not open-source.
- Kubernetes is open-source and is used by many different cloud providers.
- Kubernetes provides a degree of standardization across cloud environments.

### EKS launch modes

EKS supports two launch modes:

- **EC2 launch mode:** Deploy worker nodes using EC2 instances.
- **Fargate mode:** Deploy serverless containers in an EKS cluster.

### EKS use cases

EKS is useful when:
- A company is already using Kubernetes on-premises.
- A company is already using Kubernetes in another cloud.
- A company wants to use the Kubernetes API while having AWS manage the Kubernetes cluster.

From an exam perspective, remember that Kubernetes is cloud agnostic. It can be used with AWS, Azure, Google Cloud, and other cloud providers.

This can make migrating between cloud providers easier when using Kubernetes.

### EKS architecture

An example architecture includes:
- A VPC spanning three Availability Zones.
- Public and private subnets.
- EKS worker nodes, such as EC2 instances.
- EKS Pods running on those nodes.

**Pods** are similar to ECS tasks, but the terminology is different. When you see Pods, it relates to Kubernetes.

The EKS Pods run on EKS Nodes. These nodes can be managed by an Auto Scaling group.

To expose an EKS service or Kubernetes service, you can configure:
- A private load balancer.
- A public load balancer.

These load balancers can direct traffic to the application.

### EKS node types

There are three main ways to run workloads in EKS.

#### 1. Managed node groups

AWS creates and manages the EC2 worker nodes for you.

- Nodes are part of an Auto Scaling group managed by the EKS service.
- Supports On-Demand and Spot Instances.

#### 2. Self-managed nodes

You create and manage the worker nodes yourself.

- You create the nodes and register them with an EKS cluster.
- You manage the nodes as part of your own Auto Scaling group.
- You can use the pre-built Amazon EKS Optimized AMI to save time.
- Alternatively, you can build your own AMI, which is more complicated.
- Supports On-Demand and Spot Instances.

This option provides more customization and control.

#### 3. AWS Fargate

If you don't want to manage nodes, EKS supports Fargate.

- No node maintenance is required.
- You don't manage any worker nodes.
- You simply run containers on top of Amazon EKS.

### EKS storage

You can attach data volumes to an EKS cluster.

To do this, you specify a **StorageClass manifest** on your EKS cluster. This uses a CSI-compliant driver.

CSI stands for **Container Storage Interface**.

Storage options supported include:
- Amazon EBS
- Amazon EFS
- Amazon FSx for Lustre
- Amazon FSx for NetApp ONTAP

**Important exam point:** Amazon EFS is the only storage class listed in this lecture that works with EKS Fargate.

__QUESTION_START__

What is Amazon EKS, and what is Kubernetes?
__QUESTION_ANSWER__
Amazon Elastic Kubernetes Service (EKS) is AWS's managed Kubernetes service. Kubernetes is an open-source system for automated deployment, scaling, and management of containerized applications.

__QUESTION_END__

__QUESTION_START__

What is the main difference between ECS and EKS?
__QUESTION_ANSWER__
ECS is AWS-specific and not open-source. EKS uses Kubernetes, which is open-source and cloud agnostic, providing a more standardized container platform across cloud providers.

__QUESTION_END__

__QUESTION_START__

What are the three ways to manage or run nodes in an EKS cluster?
__QUESTION_ANSWER__
Managed node groups (AWS manages the EC2 nodes), self-managed nodes (you manage the EC2 nodes and Auto Scaling group), and Fargate (serverless, with no nodes to manage).

__QUESTION_END__

__QUESTION_START__

In Kubernetes, what is a Pod, and what does it run on?
__QUESTION_ANSWER__
A Pod is a Kubernetes workload unit, similar to an ECS task. Pods run on EKS worker nodes.

__QUESTION_END__

__QUESTION_START__

Which storage option works with EKS Fargate, according to the lecture?
__QUESTION_ANSWER__
Amazon EFS. The lecture identifies EFS as the only listed storage option that works with Fargate.

__QUESTION_END__

__QUESTION_START__

What is CSI in Amazon EKS, and what is it used for?

__EXAM__

__QUESTION_ANSWER__
CSI stands for Container Storage Interface. EKS uses CSI-compliant drivers to attach and manage storage volumes through Kubernetes StorageClass manifests.

__QUESTION_END__


__TODO_START__
Know the difference between EKS and ECS.

Know EKS Node Types (Manged Node Group, Self Managed Node, Fargate)

__TODO_END__

# Amazon EKS Pod Identity

Amazon EKS Pod Identity allows Kubernetes Pods to access other AWS services, such as Amazon S3 and DynamoDB, by providing them with AWS credentials.

### How EKS Pod Identity works

A Kubernetes **Service Account** is the Kubernetes identity under which a Pod runs.

- Typically, you create one Service Account per application.
- You associate that Service Account with an IAM role.
- One IAM role corresponds to one Service Account.
- Every Pod using that Service Account receives the role's temporary credentials.
- The Pods can then make AWS API calls, such as accessing S3 or DynamoDB.

To make this work, you install the **EKS Pod Identity Agent** on every node.

The agent acts as the bridge that provides AWS credentials to Pods using their Service Accounts.

### EKS Horizontal Pod Autoscaler (HPA)

The Horizontal Pod Autoscaler automatically increases or decreases the number of Pod replicas based on application demand.

For example:
- An application currently has two Pod replicas.
- Traffic increases.
- The target CPU utilization is 60%.
- HPA determines that five replicas are needed.
- Additional Pods are created automatically.

HPA can scale based on:
- CPU utilization
- Memory utilization
- Custom metrics

Metrics can be obtained through services such as:
- Metrics Server
- CloudWatch
- Prometheus

**Important:** HPA scales Pods, not nodes.

If there is insufficient capacity on the existing nodes, newly created Pods remain in a pending state because there is nowhere to run them.

You then need a node autoscaler to add capacity. Once additional nodes are available, the pending Pods can be scheduled.

If you use Fargate, you don't manage nodes, so HPA is sufficient to deploy and scale your application.

If you manage your own nodes, you also need node autoscaling.

### EKS cluster autoscaling

There are several approaches to scaling the nodes in an EKS cluster.

#### 1. Cluster Autoscaler (legacy approach)

Cluster Autoscaler automatically adjusts the number of nodes in your cluster.

- Each node is managed by an Auto Scaling group.
- Nodes within an Auto Scaling group have the same instance type.
- For example, if your nodes use `m4.xlarge`, additional capacity will come from more `m4.xlarge` instances.

When additional Pods cannot be scheduled due to insufficient capacity, Cluster Autoscaler can increase the number of nodes.

#### 2. Karpenter

Karpenter is a project that automatically launches appropriately sized compute resources in response to changes in workload demand.

- It can launch different EC2 instance types.
- It supports Spot Instances.
- It can use Fargate.
- It can respond to workload changes in under a minute, according to the lecture.

Unlike Cluster Autoscaler, Karpenter is not limited to adding more instances of the same type.

This allows an EKS cluster to use a wider mix of instance types and resources.

#### 3. EKS Auto Mode

EKS Auto Mode is an AWS-managed version of Karpenter.

- AWS manages the autoscaling functionality.
- You don't need to deploy and manage Karpenter yourself.
- It automatically scales cluster compute resources based on workload requirements.
- It supports different resource types.

The lecture identifies EKS Auto Mode as the recommended approach for newer EKS deployments.

### Summary: Pod scaling vs. node scaling

There are two different layers of autoscaling:

**Pod layer:**
- Use Horizontal Pod Autoscaler (HPA).
- HPA increases or decreases the number of Pod replicas.
- New Pods may remain pending if there isn't enough node capacity.

**Node layer:**
- Use Cluster Autoscaler with an Auto Scaling group, Karpenter, or EKS Auto Mode.
- These solutions increase the available compute capacity so pending Pods can run.

### AWS Load Balancer Controller for EKS

The AWS Load Balancer Controller allows you to expose applications running in EKS through load balancers without manually creating them.

The process:

1. You have an EKS cluster running your application.
2. You create a Kubernetes Ingress resource.
3. The AWS Load Balancer Controller creates and manages an Application Load Balancer (ALB).
4. Alternatively, you can use a Kubernetes Service to create a Network Load Balancer (NLB).
5. The controller can register your Pods directly as targets in the ALB.
6. Users can access your application through the load balancer.

You can choose the load balancer type:
- Application Load Balancer (ALB)
- Network Load Balancer (NLB)

**Key takeaway:** If you want load balancers in your Kubernetes cluster to expose your applications, install and use the AWS Load Balancer Controller for EKS.

__QUESTION_START__

How does Amazon EKS Pod Identity allow Pods to access AWS services?
__QUESTION_ANSWER__
A Kubernetes Service Account is associated with an IAM role. Pods using that Service Account receive temporary credentials for the role and can make AWS API calls to services such as S3 and DynamoDB. The EKS Pod Identity Agent provides the credential bridge.

__QUESTION_END__

__QUESTION_START__

What is the purpose of the EKS Pod Identity Agent?
__QUESTION_ANSWER__
It runs on each node and acts as the bridge that provides AWS temporary credentials to Pods through their Kubernetes Service Accounts.

__QUESTION_END__

__QUESTION_START__

What does the Horizontal Pod Autoscaler (HPA) scale, and what metrics can it use?
__QUESTION_ANSWER__
HPA scales the number of Pod replicas, not the number of nodes. It can use CPU, memory, and custom metrics.

__QUESTION_END__

__QUESTION_START__

What happens when HPA creates additional Pods but the EKS cluster has insufficient node capacity?
__QUESTION_ANSWER__
The new Pods remain pending until a node autoscaler adds sufficient compute capacity.

__QUESTION_END__

__QUESTION_START__

What is the difference between Cluster Autoscaler and Karpenter?
__QUESTION_ANSWER__
Cluster Autoscaler generally adds nodes of the same instance type within an Auto Scaling group. Karpenter can launch different instance types and right-sized compute resources based on workload demand.

__QUESTION_END__

__QUESTION_START__

What is EKS Auto Mode?
__QUESTION_ANSWER__
An AWS-managed version of Karpenter that automatically scales EKS compute resources without requiring you to deploy and manage Karpenter yourself.

__QUESTION_END__

__QUESTION_START__

What are the two layers of autoscaling in EKS, and what handles each?
__QUESTION_ANSWER__
The Pod layer uses Horizontal Pod Autoscaler (HPA) to scale Pod replicas. The node layer uses Cluster Autoscaler, Karpenter, or EKS Auto Mode to add compute capacity.

__QUESTION_END__

__QUESTION_START__

What does the AWS Load Balancer Controller do in EKS?
__QUESTION_ANSWER__
It automatically creates and manages AWS load balancers for Kubernetes applications. It supports ALBs through Ingress resources and NLBs through Kubernetes Services.

__QUESTION_END__

__QUESTION_START__

Which AWS component should you install to automatically expose EKS applications through ALBs or NLBs?
__QUESTION_ANSWER__
The AWS Load Balancer Controller for EKS.

__QUESTION_END__


__TODO_START__
Understand the Pod Instance relationship.
Understand how to call AWS Services (s3, rds) from within __EKS Pod__
Understand Node/Pod Capacity and the HPA (autoscaler)
Understand how to add Load Balancer for EKS, - Understand the difference why's and what-for's of NLB ALB (4:30)
__TODO_END__

# AWS Container Services and On-Premises Deployments

AWS provides two services for running container workloads on customer-managed, on-premises infrastructure:

- Amazon ECS Anywhere
- Amazon EKS Anywhere

## Amazon ECS Anywhere

Amazon ECS Anywhere allows you to run containers on customer-managed infrastructure, including:
- On-premises servers
- Virtual machines
- Other customer-managed environments

It allows you to deploy Amazon ECS tasks outside AWS.

### How ECS Anywhere works

You have your AWS cloud environment and your corporate data center. You use the ECS service and its control plane to manage containers running on-premises.

To set this up, you must install two agents on your on-premises servers:

- **ECS container agent:** Registers with the ECS cluster.
- **SSM agent:** Registers with the AWS Systems Manager (SSM) service.

You then specify the **external launch type** for your ECS services and tasks.

Once registered, you can use the ECS service directly from the AWS console to launch and manage containers in your corporate data center.

This requires an internet connection between your on-premises environment and AWS.

You must have a stable connection to your designated AWS Region.

### ECS Anywhere use cases

ECS Anywhere is useful for meeting:
- Compliance requirements
- Regulatory requirements
- Latency requirements

It also allows applications to run outside AWS Regions and closer to other services.

Examples include:
- On-premises machine learning
- Video processing
- Data processing

The main benefit is bringing the capabilities of ECS to your on-premises infrastructure, while maintaining an internet connection to AWS.

## Amazon EKS Anywhere

Although the name is similar to ECS Anywhere, the concepts are different.

EKS Anywhere allows you to create and operate a Kubernetes cluster outside AWS, such as in your on-premises data center.

### Amazon EKS Distro

EKS Anywhere uses **Amazon EKS Distro**, which is Amazon's distribution of Kubernetes.

It is the distribution AWS uses to run the Amazon EKS service, with additional tools.

You can install this same distribution on-premises.

Reasons to use Amazon EKS Distro include:
- Reducing support costs.
- Avoiding the maintenance of redundant third-party tools.

Unlike ECS Anywhere, EKS Anywhere can operate without a connection to AWS.

### Installing and connecting EKS Anywhere

To get an EKS Anywhere cluster started on-premises, you use the **EKS Anywhere installer**.

Connecting the cluster to AWS is optional.

If you want to connect it, you can use the **EKS Connector**.

The EKS Connector allows Amazon EKS to manage your on-premises EKS cluster through the AWS environment.

There are different connectivity modes:

#### 1. Fully connected or partially disconnected mode

There is a connection between your on-premises data center and Amazon EKS.

This allows you to use the EKS console to manage your on-premises Kubernetes cluster.

#### 2. Fully disconnected mode

There is no connection to AWS.

You install Amazon EKS Distro and use open-source tools on-premises to manage your clusters.

This provides the benefits of an EKS cluster on-premises without requiring a connection to AWS.



__QUESTION_START__

What is Amazon ECS Anywhere?
__QUESTION_ANSWER__
A service that allows you to run and manage ECS containers on customer-managed infrastructure, including on-premises servers and virtual machines.

__QUESTION_END__

__QUESTION_START__

Which two agents must be installed on-premises for ECS Anywhere?
__QUESTION_ANSWER__
The ECS container agent, which registers with the ECS cluster, and the SSM agent, which registers with AWS Systems Manager.

__QUESTION_END__

__QUESTION_START__

Which ECS launch type is used for ECS Anywhere?
__QUESTION_ANSWER__
External launch type.

__QUESTION_END__

__QUESTION_START__

Does ECS Anywhere require an internet connection to AWS?
__QUESTION_ANSWER__
Yes. It requires a stable internet connection to the designated AWS Region so the on-premises infrastructure can communicate with the ECS and SSM services.

__QUESTION_END__

__QUESTION_START__

What are common use cases for ECS Anywhere?
__QUESTION_ANSWER__
Meeting compliance, regulatory, and latency requirements, and running workloads such as machine learning, video processing, and data processing outside AWS Regions.

__QUESTION_END__

__QUESTION_START__

What is Amazon EKS Anywhere?
__QUESTION_ANSWER__
A service that allows you to create and operate Kubernetes clusters on customer-managed infrastructure, such as an on-premises data center.

__QUESTION_END__

__QUESTION_START__

What is Amazon EKS Distro?
__QUESTION_ANSWER__
Amazon's distribution of Kubernetes, which is also used to run the Amazon EKS service. It allows you to run the same distribution on-premises.

__QUESTION_END__

__QUESTION_START__

What tool is used to install an EKS Anywhere cluster on-premises?
__QUESTION_ANSWER__
The EKS Anywhere installer.

__QUESTION_END__

__QUESTION_START__

What is the purpose of the EKS Connector?
__QUESTION_ANSWER__
It optionally connects an on-premises EKS Anywhere cluster to AWS, allowing Amazon EKS to manage the cluster through the AWS environment.

__QUESTION_END__

__QUESTION_START__

What is the difference between connected and fully disconnected EKS Anywhere modes?
__QUESTION_ANSWER__
Connected modes allow the on-premises cluster to communicate with AWS and be managed through the EKS console. Fully disconnected mode operates without an AWS connection and uses open-source tools on-premises for cluster management.

__QUESTION_END__

__QUESTION_START__

What is the key difference between ECS Anywhere and EKS Anywhere regarding AWS connectivity?
__QUESTION_ANSWER__
ECS Anywhere requires a stable internet connection to AWS. EKS Anywhere can operate fully disconnected from AWS.

__QUESTION_END__

# AWS Lambda

## Lambda integrations

AWS Lambda integrates with many AWS services. Important integrations include:

| AWS Service | Lambda integration |
|---|---|
| API Gateway | Invoke Lambda from a REST API. |
| Kinesis | Read data from a stream. |
| DynamoDB | Read data from a DynamoDB change log stream. |
| S3 | React to new objects being created in an S3 bucket. |
| Internet of Things (IoT) | Trigger Lambda from IoT events. |
| EventBridge | Trigger Lambda based on EventBridge rules and events. |
| CloudWatch Logs | React to log events. |
| SNS | React to notifications. |
| Cognito | Run pre- and post-authentication hooks. |
| SQS | Read data from a queue. |

### Common Lambda architectures

#### Serverless thumbnail creation

A common architecture is automatically creating thumbnails when images are uploaded to S3.

1. A new image is uploaded to Amazon S3.
2. The upload triggers a Lambda function.
3. Lambda creates a thumbnail.
4. The new thumbnail is uploaded to Amazon S3.
5. Metadata about the thumbnail can be stored in DynamoDB.

Metadata could include:
- Image name
- Image size
- Creation date

#### Serverless CRON job

Another common architecture uses EventBridge to trigger a Lambda function on a schedule.

For example, EventBridge can trigger Lambda every hour to perform a task.

This effectively provides a serverless CRON job.

## Lambda programming languages and containers

Lambda supports many programming languages, including:
- Node.js (JavaScript)
- Python
- Java
- C#
- .NET Core
- PowerShell
- Ruby

Additional languages, such as Rust and Golang, can be supported through the Lambda Custom Runtime API.

### Lambda container images

Lambda also supports container images.

However, the container image must implement the **Lambda Runtime API**.

__EXAM__ From an exam perspective, remember that if you want to run Docker container images, ECS or Fargate is generally preferred over Lambda.

Although Lambda supports customized Docker images, ECS and Fargate are the more appropriate choices for running general container workloads.

The most important Lambda language support to remember is Node.js and Python.

## Lambda limits

Understanding Lambda's limits helps determine whether it is appropriate for a workload, especially when comparing it with ECS or batch processing.

| Resource | Limit |
|---|---:|
| Maximum RAM | 10 GB |
| Maximum execution time | 15 minutes |
| Maximum temporary storage | 10 GB |
| Deployment package (zipped) | 50 MB |
| Deployment package (unzipped) | 250 MB, including layers |
| Concurrent executions | 1,000 by default |
| Maximum container image size | 10 GB |
| Synchronous invocation payload | 6 MB |
| Asynchronous invocation payload | 256 KB |

The concurrency limit is a soft limit and can be increased.

### CPU allocation

Lambda CPU allocation is linked to the amount of RAM configured.

According to the lecture:
- Approximately 1,800 MB RAM provides 2 vCPUs.
- Approximately 10 GB RAM provides 6 vCPUs.

For long-running executions, such as a one-hour task, Lambda is not a suitable choice because of its 15-minute execution timeout.

## Lambda concurrency

Lambda supports up to 1,000 concurrent executions by default.

You can configure **reserved concurrency** at the function level.

Reserved concurrency provides:
- A maximum concurrency limit for a specific function.
- Reserved execution capacity for that function.

If the concurrency limit is exceeded, additional invocations are throttled.

You can retry throttled requests. If you need more concurrency, you can request a quota increase through AWS Service Quotas.

### Why reserved concurrency matters

Consider an architecture where Lambda is invoked by:
- An Application Load Balancer (ALB).
- API Gateway.
- Users invoking Lambda through the AWS SDK or CLI.

Suppose the application behind the ALB becomes very popular and consumes all 1,000 available concurrent executions.

The API Gateway requests and SDK/CLI requests may then be throttled because no concurrency capacity remains.

To prevent this, you can reserve concurrency for specific functions.

For example, reserve capacity for the API Gateway function and the SDK/CLI function.

This ensures those functions have dedicated execution capacity instead of allowing one popular application to consume all available concurrency.

## Lambda deployment with CodeDeploy

AWS CodeDeploy can gradually shift traffic between two Lambda versions or aliases.

This functionality is integrated with the AWS SAM framework.

For example:
- A production alias initially points to version 1.
- You deploy version 2.
- CodeDeploy gradually shifts traffic from version 1 to version 2.

An example progression might be:
- 100% to version 1, 0% to version 2.
- 80% to version 1, 20% to version 2.
- Gradually continue until 100% goes to version 2.

### Traffic-shifting strategies

**1. Linear deployment**

Traffic gradually increases toward the new version at regular intervals.

For example:
- Shift 10% every 3 minutes.
- Shift 10% every 10 minutes.

**2. Canary deployment**

A small percentage of traffic is sent to the new version first.

For example:
- Shift 10% of traffic for 5 minutes.
- If everything remains stable and no rollback occurs, shift all traffic to the new version.

Other examples include Canary 10% for 30 minutes.

Canary deployment allows you to test a small subset of traffic before completing the deployment.

**3. All-at-once deployment**

All traffic is immediately shifted from version 1 to version 2.

### Pre-traffic and post-traffic hooks

You can run pre-traffic and post-traffic hooks to check the health of the Lambda function.

This allows you to validate the new version before shifting all traffic to it.

## Lambda monitoring

### Amazon CloudWatch

CloudWatch provides monitoring for Lambda through:

**CloudWatch Logs:**
- Lambda execution logs.

**CloudWatch Metrics:**
- Successful invocations.
- Error rates.
- Latency.
- Timeouts.

Lambda needs an execution role that allows access to CloudWatch Logs.

### AWS X-Ray

AWS X-Ray can trace Lambda function invocations.

To enable it:
1. Enable X-Ray tracing in the Lambda configuration.
2. Lambda runs the X-Ray daemon for you.
3. Add tracing instrumentation in your code using the AWS SDK.
4. Ensure the Lambda execution role has the necessary X-Ray permissions.

__QUESTION_START__

What are some common AWS service integrations with Lambda?
__QUESTION_ANSWER__
API Gateway, Kinesis, DynamoDB Streams, S3, IoT, EventBridge, CloudWatch Logs, SNS, Cognito, and SQS.

__QUESTION_END__

__QUESTION_START__

How does a serverless thumbnail creation architecture using Lambda work?
__QUESTION_ANSWER__
An image uploaded to S3 triggers Lambda, which creates a thumbnail and uploads it to S3. Metadata about the image can also be stored in DynamoDB.

__QUESTION_END__

__QUESTION_START__

How can you create a serverless CRON job using Lambda?
__QUESTION_ANSWER__
Use Amazon EventBridge to trigger a Lambda function on a schedule, such as once every hour.

__QUESTION_END__

__QUESTION_START__

Which programming languages are commonly supported by AWS Lambda, and how can other languages be supported?
__QUESTION_ANSWER__
Node.js, Python, Java, C#, .NET Core, PowerShell, and Ruby are supported. Other languages, such as Rust and Golang, can use the Lambda Custom Runtime API.

__QUESTION_END__

__QUESTION_START__

When should you prefer ECS or Fargate over Lambda for container workloads?
__EXAM__
__QUESTION_ANSWER__
When running general Docker container images and workloads, ECS or Fargate is generally preferred. Lambda container images must implement the Lambda Runtime API.

__QUESTION_END__

__QUESTION_START__

What is the maximum execution time for an AWS Lambda function?
__QUESTION_ANSWER__
15 minutes.

__QUESTION_END__

__QUESTION_START__

What are the maximum Lambda deployment package sizes?
__QUESTION_ANSWER__
50 MB zipped and 250 MB unzipped, including layers.

__QUESTION_END__

__QUESTION_START__

What are the default Lambda concurrency limit and its purpose?
__QUESTION_ANSWER__
1,000 concurrent executions by default. It limits how many Lambda executions can run simultaneously. The soft limit can be increased through AWS Service Quotas.

__QUESTION_END__

__QUESTION_START__

What is reserved concurrency in AWS Lambda?
__QUESTION_ANSWER__
Reserved concurrency reserves execution capacity for a specific Lambda function while also setting its maximum concurrency limit.

__QUESTION_END__

__QUESTION_START__

What happens when a Lambda function exceeds its concurrency limit?
__QUESTION_ANSWER__
Additional invocations are throttled. Requests can be retried, or you can request a concurrency quota increase through AWS Service Quotas.

__QUESTION_END__

__QUESTION_START__

Why would you reserve concurrency for individual Lambda functions?
__QUESTION_ANSWER__
To prevent one heavily used function from consuming all available concurrency and causing other functions, such as API Gateway integrations, to be throttled.

__QUESTION_END__

__QUESTION_START__

What are the three Lambda traffic-shifting deployment strategies supported by CodeDeploy?
__QUESTION_ANSWER__
Linear (gradually shifts traffic at regular intervals), Canary (shifts a small percentage first, then the remainder), and All-at-once (immediately shifts all traffic).

__QUESTION_END__

__QUESTION_START__

What are pre-traffic and post-traffic hooks used for in Lambda deployments?
__QUESTION_ANSWER__
They run health checks to validate the new Lambda version before or after traffic is shifted.

__QUESTION_END__

__QUESTION_START__

Which AWS services are used to monitor and trace Lambda functions?
__QUESTION_ANSWER__
CloudWatch Logs and CloudWatch Metrics provide execution logs and performance metrics. AWS X-Ray provides distributed tracing of Lambda invocations.

__QUESTION_END__

__QUESTION_START__

What permissions does a Lambda execution role need for CloudWatch and X-Ray monitoring?
__QUESTION_ANSWER__
It needs the appropriate permissions to write execution logs to CloudWatch Logs and send tracing data to AWS X-Ray.

__QUESTION_END__


__TODO_START__
Set-up a lambda function - maybe also layers.  Use codeDeploy to manage updating (66/5:00).  See execution logging (this is a dataEvent). fetch a file from S3

Understand why/when Fargate would be preferred over Lambda


Update question(s) regarding limits.  AI didn't cover all the limits. RAM/CPU/Timeout etc.


Understand concurrency/reserved/throttle (66/4:00)

Verify AI question about about tracing... I don't recall the question mentions x-ray required
__TODO_END__

# AWS Lambda — VPC Networking and Invocation Types

## Lambda and VPC networking

By default, Lambda functions run outside your VPC.

This provides access to the public internet and public AWS service APIs, such as DynamoDB.

However, a Lambda function running outside your VPC cannot directly access private resources, such as an RDS database in a private subnet.

### Deploying Lambda inside a VPC

If you deploy a Lambda function inside your VPC:

- The Lambda function is assigned a security group.
- It runs within your VPC.
- It can access private resources, such as an RDS database.

However, accessing the public internet requires additional configuration.

### Lambda internet access through a NAT Gateway

If Lambda is deployed in a private subnet, you can deploy a NAT Gateway or NAT Instance in a public subnet.

The traffic flow is:

1. Lambda runs in the private subnet.
2. Traffic goes through the NAT Gateway.
3. The NAT Gateway sends traffic through the Internet Gateway.
4. Traffic reaches the public internet.

### Accessing DynamoDB

DynamoDB has a public API.

There are two ways for a Lambda function in a private subnet to access DynamoDB:

1. Use a NAT Gateway to reach DynamoDB through the Internet Gateway.
2. Create a VPC endpoint for DynamoDB so traffic stays within the AWS network.

### Important exam point: Lambda in a public subnet

Deploying Lambda in a public subnet does **not** give it internet access.

To access the internet, Lambda must be deployed in a private subnet and use a NAT device.

Even if Lambda is deployed in a private subnet without NAT or an Internet Gateway, its CloudWatch Logs integration will still work. This functionality is embedded in the Lambda service.

## Giving Lambda a fixed public IP

When Lambda runs outside a VPC, it receives a random public IP from AWS when accessing the internet.

If an external API needs to identify and allow traffic from a fixed IP address, this can create a problem.

### Solution: NAT Gateway with an Elastic IP

You can give Lambda a fixed public IP by deploying it in a private subnet and routing its internet traffic through a NAT Gateway.

Architecture:

1. Deploy Lambda in a private subnet.
2. Route its internet traffic through a NAT Gateway in a public subnet.
3. Attach an Elastic IP to the NAT Gateway.
4. The NAT Gateway sends traffic through the Internet Gateway to the external API.

The NAT Gateway's Elastic IP becomes the public source IP seen by the external API.

This means all Lambda internet traffic routed through that NAT Gateway appears to originate from the same fixed Elastic IP.

You can then configure network security on the external API to allow traffic from that IP.

## Lambda invocation types

There are two main types of Lambda invocation:

- Synchronous
- Asynchronous

### 1. Synchronous invocation

Common synchronous invocation sources include:
- AWS CLI
- AWS SDK
- API Gateway

With synchronous invocation, the client waits for the Lambda function to execute and return a response.

The response is returned directly to the caller.

Error handling must be performed on the client side, including:
- Retries
- Exponential backoff

Example architecture:

1. A client invokes API Gateway.
2. API Gateway forwards the request to Lambda.
3. Lambda processes the request.
4. Lambda returns a response through API Gateway.
5. API Gateway returns the response to the client.

### 2. Asynchronous invocation

Common asynchronous invocation sources include:
- Amazon SNS
- Amazon S3
- Amazon EventBridge

With asynchronous invocation, the source service invokes Lambda without waiting for the function's result.

If Lambda encounters an error, AWS automatically retries the invocation, up to three total attempts according to the lecture.

This means a Lambda function may execute multiple times for the same event.

Therefore, your processing should be **idempotent**.

Idempotency means that processing the same event multiple times produces the same effective result as processing it once.

### Dead-letter queues (DLQ)

For asynchronous invocations, you can configure a dead-letter queue to capture events that fail processing after retries.

The DLQ can use:
- Amazon SNS
- Amazon SQS

This provides a place to retain and process failed events.

## Lambda architecture: SNS directly to Lambda vs. SNS to SQS to Lambda

Consider two architectures for processing files uploaded to S3.

### Architecture 1: S3 → SNS → Lambda

1. A new file is uploaded to S3.
2. S3 sends a notification to SNS.
3. SNS immediately invokes Lambda.
4. Lambda processes the event.

This architecture allows Lambda to start processing events immediately and scale to a high number of concurrent executions.

For example, if 1,000 files are uploaded per second, Lambda can execute many functions in parallel.

However, if Lambda executions fail, you need a DLQ to ensure failed events are retained for later processing.

### Architecture 2: S3 → SNS → SQS → Lambda

1. A new file is uploaded to S3.
2. S3 sends a notification to SNS.
3. SNS sends the messages to an SQS queue.
4. Lambda consumes messages from SQS in batches.
5. Lambda processes the messages.

For example:
- One Lambda execution receives a batch of 10 messages.
- Another Lambda execution receives another batch of 10 messages.

The SQS queue fills up as events arrive, and Lambda processes the messages in batches.

Advantages:
- More efficient batch processing.
- Messages remain in SQS if Lambda processing fails.
- The queue provides a buffer between incoming events and processing capacity.

Trade-off:
- Processing may be delayed because Lambda consumes messages from the queue in batches rather than being invoked immediately for every event.

### Architecture comparison

| Feature | SNS → Lambda | SNS → SQS → Lambda |
|---|---|---|
| Processing | Immediate invocation | Batch consumption |
| Concurrency | Can scale rapidly | Scales based on queue consumption |
| Processing efficiency | Individual event processing | Batch processing |
| Failure handling | DLQ recommended | Messages retained in SQS for retry |
| Latency | Lower | Potentially higher |
| Buffering | No SQS buffer | SQS provides a buffer |

**Key takeaway:** Use SNS directly with Lambda when immediate processing is important. Use SNS with SQS and Lambda when buffering, batch processing, and retaining messages during failures are important.

__QUESTION_START__

Can a Lambda function deployed in a public subnet automatically access the internet?
__QUESTION_ANSWER__
No. Lambda does not automatically receive internet access from being placed in a public subnet.

__QUESTION_END__

__QUESTION_START__

How can a Lambda function deployed in a private subnet access the public internet?
__QUESTION_ANSWER__
Route its traffic through a NAT Gateway or NAT Instance in a public subnet, which then uses an Internet Gateway.

__QUESTION_END__

__QUESTION_START__

How can a Lambda function in a private subnet access DynamoDB without using a NAT Gateway?
__QUESTION_ANSWER__
Create a VPC endpoint for DynamoDB, allowing the Lambda function to access the service without routing traffic through the public internet.

__QUESTION_END__

__QUESTION_START__

How can you give a Lambda function a fixed public IP address when accessing external APIs?
__QUESTION_ANSWER__
Deploy Lambda in a private subnet and route its internet traffic through a NAT Gateway with an attached Elastic IP. The external API will see that fixed Elastic IP as the source address.

__QUESTION_END__

__QUESTION_START__

Does Lambda CloudWatch Logs integration work when Lambda is deployed in a private subnet without NAT or an Internet Gateway?
__QUESTION_ANSWER__
Yes. CloudWatch Logs integration is handled by the Lambda service itself.

__QUESTION_END__

__QUESTION_START__

What is the difference between synchronous and asynchronous Lambda invocation?
__QUESTION_ANSWER__
Synchronous invocation makes the caller wait for the Lambda response. Asynchronous invocation allows the source service to invoke Lambda without waiting for the result.

__QUESTION_END__

__QUESTION_START__

Which services commonly invoke Lambda synchronously?
__QUESTION_ANSWER__
AWS CLI, AWS SDK, and API Gateway.

__QUESTION_END__

__QUESTION_START__

Which services commonly invoke Lambda asynchronously?
__QUESTION_ANSWER__
Amazon SNS, Amazon S3, and Amazon EventBridge.

__QUESTION_END__

__QUESTION_START__

How does error handling differ between synchronous and asynchronous Lambda invocations?
__QUESTION_ANSWER__
With synchronous invocation, the client handles retries and error handling. With asynchronous invocation, Lambda automatically retries failed executions.

__QUESTION_END__

__QUESTION_START__

What does idempotency mean in AWS Lambda, and why is it important?
__QUESTION_ANSWER__
Idempotency means processing the same event multiple times produces the same effective result as processing it once. It is important because asynchronous Lambda invocations can be retried and executed multiple times.

__QUESTION_END__

__QUESTION_START__

What is a Lambda dead-letter queue (DLQ), and which services can be used for it?
__QUESTION_ANSWER__
A DLQ captures events that fail asynchronous Lambda processing after retries. It can use Amazon SQS or Amazon SNS.

__QUESTION_END__

__QUESTION_START__

What is the difference between S3 → SNS → Lambda and S3 → SNS → SQS → Lambda?
__QUESTION_ANSWER__
SNS directly invokes Lambda for immediate processing and potentially high concurrency. Adding SQS provides message buffering and batch processing, but can introduce processing delays.

__QUESTION_END__

__QUESTION_START__

Why would you add SQS between SNS and Lambda?
__QUESTION_ANSWER__
To buffer incoming messages, support batch processing, and retain messages when Lambda cannot successfully process them.

__QUESTION_END__

# AWS Lambda Durable Functions and Provisioned Concurrency

## Lambda Durable Functions

### Purpose

Lambda Durable Functions are designed to run **multi-step workflows lasting from minutes to months**, written as ordinary Lambda code.

Unlike traditional Lambda functions, they resemble Step Functions, but the workflow is written directly in function code using the **Durable Execution SDK**. There is no separate state machine.

Each step is checkpointed. When the function encounters a wait or callback, execution is suspended. When it resumes, the function replays its code but skips steps that have already completed.

For example, if step one charges a credit card, the result is saved. When the workflow resumes, that completed step is not executed again.

### Execution and billing

- Waits and callbacks suspend Lambda execution.
- There is no charge for compute while the function is suspended.
- A durable Lambda workflow can run for up to **one year**.
- Billing is based on the compute used during active execution.

### Example workflow

An order-processing workflow could:

1. Charge the customer's credit card.
2. Wait three days.
3. Wait for manager approval.
4. Ship the order.
5. Finish.

The entire workflow could take days or longer, while billing only for the compute used during active execution.

### Why use durable functions?

The workflow and business logic can live in one codebase. This makes development easier and allows developers to write straightforward unit tests.

## Lambda Durable Functions vs. Step Functions

| Feature | Step Functions | Lambda Durable Functions |
|---|---|---|
| Design | Visual, declarative state machine | Code-first workflow inside the function |
| Integrations | Over 200 built-in AWS service integrations | Integrations added by the developer using SDK calls |
| Visibility | Execution history and easy auditing | Checkpoints and logs |
| Best suited for | Orchestrating many services and teams | Developer-centric logic contained in one codebase |

**Exam consideration:** Step Functions are generally better for orchestrating many services and teams. Lambda Durable Functions are suited to workflows where developers prefer to keep the logic in one codebase.

For high-volume, short-duration event processing (up to five minutes), consider **Step Functions Express** rather than Step Functions Standard.

## Lambda Cold Starts

A cold start occurs when a new Lambda execution environment is created.

During initialization (the **init** phase):

- The code is loaded.
- Code outside the handler is executed.
- Dependencies and SDKs may be loaded.

If initialization takes a long time, the first request handled by that new instance experiences higher latency than subsequent requests.

This is the concept of a Lambda cold start.

## Provisioned Concurrency

Provisioned Concurrency allocates concurrency before the function is invoked.

The execution environments are already initialized, so the cold start does not occur for those provisioned environments. This helps keep invocation latency low.

### Configuration

- Provisioned Concurrency can be configured on a **function version or alias**.
- Application Auto Scaling can manage Provisioned Concurrency.
- Scaling can use a target tracking policy or a scheduled policy.

### Provisioned Concurrency is not a cap

Provisioned Concurrency does not limit the function to that number of concurrent executions.

If incoming traffic exceeds the provisioned amount, Lambda can use additional on-demand concurrency. However, those additional executions may experience cold starts.

**Key distinction:** Provisioned Concurrency prepares execution environments in advance to reduce cold-start latency; it does not impose a maximum concurrency limit.


__QUESTION_START__

What are AWS Lambda Durable Functions designed to do?
__QUESTION_ANSWER__
Run multi-step workflows lasting from minutes to months, written as ordinary Lambda code using the Durable Execution SDK.

__QUESTION_END__

__QUESTION_START__

How are Lambda Durable Functions different from traditional Lambda functions?
__QUESTION_ANSWER__
They support long-running, multi-step workflows with checkpointing, waits, and callbacks.

__QUESTION_END__

__QUESTION_START__

Do Lambda Durable Functions require a separate Step Functions state machine?
__QUESTION_ANSWER__
No. The workflow is written directly in Lambda function code using the Durable Execution SDK.

__QUESTION_END__

__QUESTION_START__

What happens when a Lambda Durable Function reaches a wait or callback?
__QUESTION_ANSWER__
Execution is suspended. When it resumes, the function replays its code but skips steps that have already completed.

__QUESTION_END__

__QUESTION_START__

What is checkpointing in Lambda Durable Functions?
__QUESTION_ANSWER__
Saving the results of completed steps so they are not executed again when the workflow resumes.

__QUESTION_END__

__QUESTION_START__

How long can a Lambda Durable Function workflow run?
__QUESTION_ANSWER__
Up to one year.

__QUESTION_END__

__QUESTION_START__

Are you charged for compute while a Lambda Durable Function is suspended during a wait or callback?
__QUESTION_ANSWER__
No. Billing is for the compute used during active execution.

__QUESTION_END__

__QUESTION_START__

What is the main development advantage of Lambda Durable Functions?
__QUESTION_ANSWER__
The workflow and business logic can be kept in one codebase, making development and unit testing easier.

__QUESTION_END__

__QUESTION_START__

What is the primary difference between Step Functions and Lambda Durable Functions?
__QUESTION_ANSWER__
Step Functions use a visual, declarative state machine. Lambda Durable Functions use a code-first workflow written inside the Lambda function.

__QUESTION_END__

__QUESTION_START__

How do Step Functions and Lambda Durable Functions differ in their AWS service integrations?
__QUESTION_ANSWER__
Step Functions have over 200 built-in integrations. Lambda Durable Functions require developers to add integrations themselves using SDK calls.

__QUESTION_END__

__QUESTION_START__

Which provides more execution visibility: Step Functions or Lambda Durable Functions?
__QUESTION_ANSWER__
Step Functions provide execution history and easier auditing. Lambda Durable Functions provide checkpoints and logs.

__QUESTION_END__

__QUESTION_START__

When should you choose Step Functions over Lambda Durable Functions?
__QUESTION_ANSWER__
When orchestrating many AWS services and teams.

__QUESTION_END__

__QUESTION_START__

When should you choose Lambda Durable Functions over Step Functions?
__QUESTION_ANSWER__
When the workflow is developer-centric and the business logic is best kept together in one codebase.

__QUESTION_END__

__QUESTION_START__

When might you choose Step Functions Express instead of Step Functions Standard?
__QUESTION_ANSWER__
For high-volume, short-duration event processing, up to five minutes.

__QUESTION_END__

__QUESTION_START__

What is a Lambda cold start?
__QUESTION_ANSWER__
When a new execution environment is created and initialized, including loading the code, running code outside the handler, and loading dependencies or SDKs.

__QUESTION_END__

__QUESTION_START__

Why can a Lambda cold start increase latency?
__QUESTION_ANSWER__
The first request handled by a new execution environment must wait for initialization to finish.

__QUESTION_END__

__QUESTION_START__

What does Provisioned Concurrency do?
__QUESTION_ANSWER__
Allocates and initializes Lambda execution environments before the function is invoked, reducing cold-start latency.

__QUESTION_END__

__QUESTION_START__

Where can Provisioned Concurrency be configured?
__QUESTION_ANSWER__
On a Lambda function version or alias.

__QUESTION_END__

__QUESTION_START__

How can Provisioned Concurrency be managed automatically?
__QUESTION_ANSWER__
Using Application Auto Scaling with target tracking or scheduled scaling.

__QUESTION_END__

__QUESTION_START__

Is Provisioned Concurrency a maximum concurrency limit?
__QUESTION_ANSWER__
No. Traffic exceeding the provisioned amount can use additional on-demand concurrency, but those additional executions may experience cold starts.

__QUESTION_END__

__TODO_START__
Build a lambda, A) standard, B) Step function, C) Durable Function
__TODO_END__


__TODO_START__
Deploy lambda such that it can access a private resource (secrete or rds) and the internet (67/1:28)

Use fixed IP (so target api can filter/block on IP, requires Nat-g, IW-G, elastic IP)

Observe executions in cloudwatch logs.

Set up DLQ for failed lambda calls(67/4:38)

Understand how to do immediate/batch execution using S3, SNS, SQS, Lambda.  What happens with failures?

See how provisioned concurrency removes cold starts, when will that not work
67/3:38

__TODO_END__

# AWS Load Balancers

## Overview of the Four Types of Managed Load Balancers

AWS provides four types of managed load balancers:

1. **Classic Load Balancer (CLB)**
   - Older generation.
   - Supports HTTP, HTTPS, TCP, and SSL (secure TCP).

2. **Application Load Balancer (ALB)**
   - Version 2, newer generation.
   - Operates at Layer 7.
   - Supports HTTP, HTTPS, and WebSocket.

3. **Network Load Balancer (NLB)**
   - Newer generation.
   - Operates at Layer 4.
   - Supports TCP, TLS (secure TCP), and UDP.

4. **Gateway Load Balancer (GWLB)**
   - Introduced in 2020.
   - Operates at Layer 3 (network/IP level).

**Recommendation:** Use newer-generation load balancers instead of the Classic Load Balancer whenever possible. They offer more features and are the direction AWS supports going forward.

Load balancers can also be configured as:
- **Internal:** Private load balancers.
- **External:** Public load balancers.

## Classic Load Balancer (CLB)

### Health Checks
- Supports health checks at:
  - Layer 7 using HTTP.
  - Layer 4 using TCP, including SSL-based checks.

### SSL Certificates
- Supports only one SSL certificate.
- The certificate can contain multiple Subject Alternative Names (SANs).
- Adding or removing a SAN requires updating the SSL certificate with the complete list of SANs.
- This is less flexible than ALB.

**__EXAM__ Architectural consideration:**
- ALB supports SNI (Server Name Indication), allowing multiple SSL certificates.
- When distinct SSL certificates are required, ALB is preferable.
- If using Classic Load Balancers with distinct SSL certificates, multiple CLBs are required.

### Two-Way SSL Authentication

When using TCP-to-TCP traffic:
- Traffic passes through the CLB and goes directly to the EC2 instance.
- SSL authentication happens at the EC2 instance level.
- This is the only way to perform two-way SSL authentication using a Classic Load Balancer.

Traffic flow:

Client → CLB → EC2 instance

## Application Load Balancer (ALB)

### General Characteristics
- Operates at Layer 7.
- Supports HTTP and HTTPS.
- Distributes traffic across multiple machines in a target group.
- Supports HTTP/2 and WebSocket.
- Supports routing rules and redirects.

### ECS Integration and Dynamic Port Mapping

ALB can distribute traffic to multiple containers running on the same EC2 instance.

This makes it a good fit for Amazon ECS because it supports dynamic port mapping.

ECS can dynamically assign ports to containers, and the ALB can route traffic to the appropriate container.

### Routing Rules and Redirects

ALB supports:
- Redirecting HTTP traffic to HTTPS.
- Path-based routing.
- Header-based routing.
- Query-string-based routing.

Example:
- `/user` routes to a users target group.
- `/search` routes to a search target group.

Each target group can have its own health check.

### ALB Target Groups

ALB targets can include:

1. **EC2 instances**
   - Can be managed by an Auto Scaling group.
   - A common architectural pattern.

2. **ECS tasks**
   - Managed by ECS.
   - Use HTTP.

3. **Lambda functions**
   - HTTP requests are translated into JSON events for Lambda.

4. **IP addresses**
   - Must be private IP addresses.

An ALB can route traffic to multiple target groups.

Health checks are configured at the target group level.

## Network Load Balancer (NLB)

### General Characteristics

- Operates at Layer 4.
- Supports TCP and UDP traffic.
- Designed for very high performance.
- Can handle millions of requests per second.
- Has lower latency than ALB.

Approximate latency figures from the lecture:
- NLB: 100 milliseconds.
- ALB: 400 milliseconds.

### Static IP Addresses

NLB provides:
- One static IP address per Availability Zone.
- Support for Elastic IP addresses when the NLB is public.

**__EXAM__ Architectural consideration:**
NLB is useful when an application requires:
- Very high performance.
- TCP or UDP traffic.
- Static IP addresses.

NLB is not included in the AWS Free Tier.

### NLB Target Groups

NLB supports three types of targets:

1. **EC2 instances**
   - Instances are registered directly with the NLB.

2. **IP addresses**
   - Can include on-premises servers.
   - Can also use private IP addresses of EC2 instances.

3. **Application Load Balancer**
   - An NLB can forward traffic to an ALB.

### Chaining NLB and ALB

**__EXAM__ Architectural consideration:**

An NLB can be placed in front of an ALB to combine their capabilities.

- NLB provides static IP addresses.
- ALB provides Layer 7 routing capabilities.

This architecture is useful when an application needs both static IP addresses and advanced application-level routing.

### Regional and Zonal DNS Names

NLB provides regional and zonal DNS names.

**Regional NLB DNS name:**
- The default DNS name.
- Resolves to the IP addresses of all NLB nodes across enabled Availability Zones.
- For an NLB deployed across three AZs, the DNS query returns three IP addresses.

**Zonal NLB DNS name:**
- Each NLB node has its own DNS name.
- A zonal DNS name resolves to only one IP address.
- You can specify an Availability Zone, such as `us-east-1a`, to resolve the IP address of that particular node.

### Why Use Zonal DNS Names?

**__EXAM__ Architectural consideration:**

Zonal DNS names can help minimize:
- Network latency.
- Cross-AZ data transfer costs.

Example:

An application is deployed across three Availability Zones and communicates with an NLB.

Ideally:
- Instances in `us-east-1a` communicate with the NLB node in `us-east-1a`.
- Instances in `us-east-1b` communicate with the NLB node in `us-east-1b`.
- Instances in `us-east-1c` communicate with the NLB node in `us-east-1c`.

Using the regional DNS name could result in traffic crossing Availability Zones, potentially increasing latency and data transfer costs.

To avoid this, the application can resolve the appropriate zonal DNS name.

**Important implementation detail:**
- Application-specific logic is required.
- The application must understand which Availability Zone it is operating in.
- It must query the corresponding zonal DNS name.

## Gateway Load Balancer (GWLB)

### General Characteristics

Gateway Load Balancer is designed to deploy, scale, and manage fleets of third-party network virtual appliances in AWS.

Common use cases include:
- Firewalls.
- Intrusion Detection Systems (IDS).
- Intrusion Prevention Systems (IPS).
- Deep packet inspection.
- Payload manipulation.

### Network Layer

- Operates at Layer 3.
- Works directly with IP packets.

### Two Main Functions

GWLB combines two functions:

1. **Transparent Network Gateway**
   - Provides a single point of entry and exit for traffic.

2. **Load Balancer**
   - Distributes traffic across virtual appliances behind the gateway.

### GENEVE Protocol

**__EXAM__ Technical detail:**
- GWLB uses the GENEVE protocol.
- Uses port 6081.

### Traffic Flow and Architecture

Example: An application needs all incoming and outgoing traffic inspected by third-party security appliances.

Implementation:

1. Deploy a Gateway Load Balancer.
2. Configure route tables so traffic passes through the GWLB.
3. Configure a target group containing third-party virtual appliances.
4. Traffic reaches the virtual appliances for inspection.
5. If the traffic is considered safe, the appliances send it back to the GWLB.
6. GWLB forwards the traffic to the application.

The key benefit is that all traffic is forced through the third-party security appliances.

### GWLB Target Groups

GWLB supports:
- EC2 instances.
- IP addresses.

When using IP addresses, they must be private IP addresses.

## Summary

| Load Balancer | Layer | Supported Protocols / Purpose |
|---|---|---|
| Classic (CLB) | Layer 4 / 7 | HTTP, HTTPS, TCP, SSL |
| Application (ALB) | Layer 7 | HTTP, HTTPS, WebSocket |
| Network (NLB) | Layer 4 | TCP, TLS, UDP |
| Gateway (GWLB) | Layer 3 | IP traffic inspection and virtual appliances |

Key distinctions:
- ALB: Application-level routing, ECS integration, multiple SSL certificates through SNI.
- NLB: High performance, static IP addresses, TCP/UDP, zonal routing.
- GWLB: Transparent traffic inspection using third-party virtual appliances.
- CLB: Older generation with fewer features.

__QUESTION_START__
What are the four types of AWS load balancers, what is the purpose of each, and what target groups do they support?
__QUESTION_ANSWER__
1. Classic Load Balancer (CLB): Older-generation load balancer supporting HTTP, HTTPS, TCP, and SSL. Routes traffic to EC2 instances.

2. Application Load Balancer (ALB): Layer 7 load balancer for HTTP/HTTPS, supporting application-level routing, redirects, and WebSockets. Targets: EC2 instances, ECS tasks, Lambda functions, and private IP addresses.

3. Network Load Balancer (NLB): Layer 4 load balancer designed for high performance and TCP, TLS, and UDP traffic. Targets: EC2 instances, IP addresses (including on-premises servers), and Application Load Balancers.

4. Gateway Load Balancer (GWLB): Layer 3 load balancer for distributing traffic through third-party network virtual appliances such as firewalls and intrusion detection systems. Targets: EC2 instances and private IP addresses.
__QUESTION_END__
__QUESTION_START__
What are the main differences between ALB, NLB, and GWLB?
__QUESTION_ANSWER__
ALB operates at Layer 7 for HTTP/HTTPS routing. NLB operates at Layer 4 for TCP/UDP traffic. GWLB operates at Layer 3 for IP traffic inspection.
__QUESTION_END__

__QUESTION_START__
What target types can an Application Load Balancer use?
__QUESTION_ANSWER__
EC2 instances, ECS tasks, Lambda functions, and private IP addresses.
__QUESTION_END__

__QUESTION_START__
What is the purpose of an NLB forwarding traffic to an ALB?
__QUESTION_ANSWER__
To combine NLB static IP addresses with ALB Layer 7 routing capabilities.
__QUESTION_END__

__QUESTION_START__
What is the purpose of a Gateway Load Balancer?
__QUESTION_ANSWER__
To distribute traffic across third-party virtual appliances for firewalling, intrusion detection, and deep packet inspection.
__QUESTION_END__

__QUESTION_START__
__EXAM__ Why is ALB preferred over CLB when multiple SSL certificates are required?
__QUESTION_ANSWER__
ALB supports SNI, allowing multiple SSL certificates. CLB supports only one certificate.
__QUESTION_END__

__QUESTION_START__
__EXAM__ How does two-way SSL authentication work with a Classic Load Balancer?
__QUESTION_ANSWER__
Using TCP-to-TCP traffic, SSL authentication occurs at the EC2 instance rather than the load balancer.
__QUESTION_END__

__QUESTION_START__
__EXAM__ When should a Network Load Balancer be used instead of an ALB?
__QUESTION_ANSWER__
When very high performance, low latency, TCP/UDP support, or static IP addresses are required.
__QUESTION_END__

__QUESTION_START__
__EXAM__ What is the difference between regional and zonal NLB DNS names?
__QUESTION_ANSWER__
Regional DNS resolves to all enabled AZ node IPs. Zonal DNS resolves to one specific AZ node IP.
__QUESTION_END__

__QUESTION_START__
__EXAM__ Why would an application use zonal NLB DNS names?
__QUESTION_ANSWER__
To direct traffic to the NLB node in the same AZ, reducing cross-AZ latency and data transfer costs.
__QUESTION_END__

__QUESTION_START__
__EXAM__ What application logic is needed to use zonal NLB DNS names?
__QUESTION_ANSWER__
The application must identify its Availability Zone and resolve the corresponding zonal DNS name.
__QUESTION_END__

__QUESTION_START__
__EXAM__ Which protocol and port does Gateway Load Balancer use?
__QUESTION_ANSWER__
GENEVE protocol on port 6081.
__QUESTION_END__

__QUESTION_START__
__EXAM__ What are the two primary functions of a Gateway Load Balancer?
__QUESTION_ANSWER__
It acts as a transparent network gateway and distributes traffic across virtual appliances.
__QUESTION_END__

__QUESTION_START__
__EXAM__ Which target types can Gateway Load Balancer use?
__QUESTION_ANSWER__
EC2 instances and private IP addresses.
__QUESTION_END__


__TODO_START__
Setup ALB for websockets - see it work with a real back-and-forth chat client.

Play with GWLB (layer 3), what is it?
__TODO_END__

# Cross-Zone Load Balancing, Sticky Sessions, and Authentication

## 1. Cross-Zone Load Balancing

Cross-zone load balancing determines whether a load balancer distributes traffic across instances in all Availability Zones (AZs) or only within its own AZ.

### With Cross-Zone Load Balancing Enabled

- Each load balancer node distributes traffic evenly across all registered EC2 instances in all Availability Zones.
- The number of EC2 instances in each AZ does not affect the distribution.
- Example:
  - AZ1 has 2 EC2 instances.
  - AZ2 has 8 EC2 instances.
  - The client sends 50% of traffic to each load balancer node.
  - Each node distributes its traffic across all 10 EC2 instances.
  - Each EC2 instance receives approximately 10% of the overall traffic.

This provides even traffic distribution across all registered instances, regardless of their AZ.

### With Cross-Zone Load Balancing Disabled

- Each load balancer node distributes traffic only to EC2 instances within its own AZ.
- Example:
  - AZ1 has 2 EC2 instances.
  - AZ2 has 8 EC2 instances.
  - The client sends 50% of traffic to each AZ.
  - Each instance in AZ1 receives 25% of the overall traffic.
  - Each instance in AZ2 receives 6.25% of the overall traffic.

Traffic remains contained within each AZ, but instances can receive different amounts of traffic when AZs have unequal numbers of instances.

Neither configuration is universally better; the choice depends on the application and its requirements.

### Cross-Zone Load Balancing Defaults and Charges

| Load Balancer | Default | Can Be Disabled? | Inter-AZ Data Charges |
|---|---|---|---|
| Classic Load Balancer (CLB) | Disabled | Yes | No additional charges when enabled |
| Application Load Balancer (ALB) | Always enabled | No | No additional charges |
| Network Load Balancer (NLB) | Disabled | Yes | Charges apply when enabled |
| Gateway Load Balancer (GWLB) | Disabled | Yes | Charges apply when enabled |

## 2. Sticky Sessions (Session Affinity)

Sticky sessions ensure that requests from the same client are directed to the same backend EC2 instance.

Normally, an Application Load Balancer distributes requests across its registered EC2 instances.

With stickiness enabled:
- A client is directed to a particular backend instance.
- Subsequent requests from that client continue going to the same instance.
- Different clients can be associated with different backend instances.

### How Sticky Sessions Work

- The load balancer uses a cookie to maintain session affinity.
- The cookie contains stickiness information and an expiration date.
- When the cookie expires, the client may be directed to another backend instance.

### Use Case

Sticky sessions are useful when application session data is stored locally on a backend instance.

For example, a user's login session may be maintained on a particular EC2 instance. Keeping subsequent requests on that instance helps preserve access to that session data.

### Disadvantages

Sticky sessions can create an imbalance in backend traffic.

For example, an instance with particularly active or persistent users may receive significantly more traffic than other instances.

### Supported Load Balancers

- Classic Load Balancer (CLB)
- Application Load Balancer (ALB)

## 3. Authentication with an Application Load Balancer

An Application Load Balancer can authenticate users before allowing requests to reach the backend application.

This functionality can remove authentication responsibilities from the application itself, allowing the application to focus on its business logic.

### Authentication Options

There are two authentication approaches:

1. **OpenID Connect (OIDC)**
   - Integrates directly with an OIDC-compliant identity provider.
   - Does not require Cognito user pools.

2. **Amazon Cognito User Pools**
   - Supports social identity providers such as Amazon, Facebook, and Google.
   - Can integrate with corporate identity providers compatible with SAML, LDAP, or Microsoft AD.

### Configuration Requirements

To enable ALB authentication:

- Configure an HTTPS listener.
- Use the appropriate listener authentication action:
  - `authenticate-oidc`
  - `authenticate-cognito`
- Configure the authentication action before forwarding requests to the backend.

### Handling Unauthenticated Users

The ALB provides three possible actions when a user is unauthenticated:

1. **Authenticate:** Redirect the user through the authentication process. This is the default behavior.
2. **Deny:** Reject the request.
3. **Allow:** Permit the request without authentication.

Allowing unauthenticated requests is useful for resources such as a login page, which users must access before authenticating.

### Example: ALB, Cognito, and IAM Identity Center

An example architecture integrates:

- Application Load Balancer
- HTTPS listener
- Amazon Cognito
- IAM Identity Center
- SAML 2.0 federation
- Amazon ECS backend

The authentication flow:

1. Users access the application through the ALB.
2. The ALB HTTPS listener initiates authentication using Cognito.
3. Cognito integrates with IAM Identity Center through SAML 2.0 federation.
4. A custom SAML 2.0 application can be configured.
5. User groups are passed as attributes.
6. Authentication and authorization determine which users can access the application.
7. Authenticated users can access the backend API running on Amazon ECS.
8. The backend can identify the authenticated user and return information appropriate to that user.

The main benefit is that authentication is handled before requests reach the application backend.


__QUESTION_START__
What is cross-zone load balancing, and how does traffic distribution differ when it is enabled versus disabled?
__QUESTION_ANSWER__
Enabled: each load balancer node distributes traffic across all registered instances in every AZ. Disabled: each node distributes traffic only to instances in its own AZ. Unequal instance counts can therefore cause uneven traffic distribution.
__QUESTION_END__

__QUESTION_START__
How do CLB, ALB, NLB, and GWLB handle cross-zone load balancing by default, and what are the associated inter-AZ data charges?
__QUESTION_ANSWER__

- CLB: disabled, no additional inter-AZ charges when enabled. 
- ALB: always enabled, no additional charges. 
- NLB and GWLB: disabled by default, charges apply when enabled.

__QUESTION_END__

__QUESTION_START__
What are sticky sessions, how do they work, and what are their benefits and disadvantages?
__QUESTION_ANSWER__
They maintain client-to-backend affinity using cookies with expiration dates. They preserve locally stored session data, such as login information, but can create uneven backend traffic. Supported by CLB and ALB.
__QUESTION_END__

__QUESTION_START__
How can an ALB authenticate users before forwarding requests, and what options exist for handling unauthenticated users?
__QUESTION_ANSWER__
Use an HTTPS listener with authenticate-oidc or authenticate-cognito. Unauthenticated users can be authenticated (default), denied, or allowed.
__QUESTION_END__

__QUESTION_START__
How can ALB, Cognito, and IAM Identity Center work together to authenticate and authorize access to an ECS application?
__QUESTION_ANSWER__
Cognito integrates with IAM Identity Center through SAML 2.0 federation. User groups can be passed as attributes, allowing authentication and authorization before requests reach the ECS backend.
__QUESTION_END__


__TODO_START__
Sent up ALB to do user authentication.

__TODO_END__

# API Gateway API Types

API Gateway supports three types of APIs:

1. REST API
2. HTTP API
3. WebSocket API

The course has primarily focused on REST APIs. HTTP APIs and WebSocket APIs are introduced at a high level.

## 1. HTTP API

HTTP APIs are a newer, simpler, lower-cost alternative to REST APIs.

### Features

- Low latency and cost-effective.
- Supports Lambda proxy integration.
- Supports HTTP proxy integration.
- Supports private integrations.
- Integrations are proxy-based; data mapping is not available.
- Supports OIDC and OAuth 2.0 authorization.
- Has built-in CORS support.
- Does not support usage plans or API keys.
- Does not support resource policies.

### HTTP API vs. REST API

| Feature | HTTP API | REST API |
|---|---|---|
| Cost | Much cheaper | More expensive |
| Latency | Lower | Higher |
| Data mapping | Not supported | Supported |
| Resource policies | Not supported | Supported |
| Usage plans | Not supported | Supported |
| API keys | Not supported | Supported |
| OIDC / OAuth 2.0 | Supported | No native support |
| CORS | Built-in support | Supported |

REST APIs provide more features and configuration options, while HTTP APIs prioritize simplicity, lower latency, and lower cost.

For the exam, __EXAM__ remember that HTTP APIs are significantly cheaper than REST APIs and have fewer features.

## 2. WebSocket API

WebSocket API is another API Gateway type.

The instructor mentions it briefly but does not explain its functionality in detail.

It is identified as a possible exam topic, but no further technical details are covered in this lecture.


__QUESTION_START__
What are the three types of APIs supported by API Gateway, and how do HTTP APIs differ from REST APIs at a high level?
__QUESTION_ANSWER__
REST, HTTP, and WebSocket APIs. HTTP APIs are simpler, lower-latency, and cheaper, but offer fewer features than REST APIs.
__QUESTION_END__

__QUESTION_START__
What integrations and authorization mechanisms does HTTP API support, and what important REST API features does it lack?
__QUESTION_ANSWER__
Lambda proxy, HTTP proxy, and private integrations; OIDC and OAuth 2.0 authorization. It lacks data mapping, usage plans, API keys, and resource policies.
__QUESTION_END__

__QUESTION_START__
Why would you choose an HTTP API instead of a REST API, and what trade-offs should you consider?

__EXAM__

__QUESTION_ANSWER__
Choose HTTP API for lower cost, lower latency, and simpler proxy-based integrations. Choose REST API when you need features such as data mapping, resource policies, API keys, or usage plans.


__QUESTION_END__

# Amazon API Gateway

## Overview and purpose

Amazon API Gateway is typically the first point of contact for clients. It exposes APIs that can invoke Lambda functions, HTTP endpoints, and AWS service APIs.

A common serverless architecture uses API Gateway to expose a REST API, Lambda to process requests, and DynamoDB for CRUD operations.

API Gateway provides several features useful when maintaining APIs at scale:

- **API versioning:** Publish multiple API versions so clients can migrate as features are added.
- **Authorization:** Control access to APIs.
- **Traffic management:** Use API keys, usage plans, and throttling.
- **Scalability:** API Gateway is serverless and scales without managing servers.
- **Request and response transformations:** Transform data for compatibility.
- **OpenAPI support:** Import or export API specifications so clients can automatically generate libraries.
- **CORS:** Support cross-origin resource sharing.

## Important limits

__EXAM__ When evaluating API Gateway as part of a solution architecture, two limits are especially important:

- **29-second request timeout:** API Gateway can time out before the backend finishes. For example, a Lambda function can have a 15-minute timeout, but an API Gateway request will still time out after approximately 29 seconds.
- **10 MB maximum payload:** A request sent through API Gateway cannot exceed 10 MB. This can make it unsuitable for directly handling large file uploads.

These limits need to be considered when deciding whether API Gateway is appropriate for an architecture.

## Deployment stages

API changes are deployed to stages. Stages can have names such as `dev`, `test`, and `prod`.

- An API can have as many stages as needed.
- Deployment history is retained, allowing a stage to be rolled back to an earlier deployment.
- A stage can point to a Lambda alias, such as `prod` or `test`.
- A Lambda alias can point to a specific function version, such as V1 or V2.

## API Gateway integrations

API Gateway can integrate with several types of backends.

### HTTP integration

API Gateway can proxy requests to an existing HTTP endpoint, such as:

- An internal HTTP API hosted on-premises.
- An Application Load Balancer.

Adding API Gateway in front of an existing HTTP backend can provide rate limiting, caching, authentication, and API keys.

### Lambda integration

API Gateway can invoke a Lambda function. This is a common way to create a REST API backed by serverless compute.

### AWS service integration

__EXAM__ API Gateway can expose an AWS service's API directly. This is highlighted as relevant to the DevOps exam and the Solutions Architect Professional exam.

Examples include:
- Starting a Step Functions workflow.
- Posting a message to SQS.

This allows API Gateway to provide features such as authentication and traffic control while proxying requests to AWS services.

## S3 file-upload architectures

__EXAM__ The lecture discusses two ways to use API Gateway in an S3 upload architecture.

### Direct API Gateway-to-S3 upload

The client sends a request to API Gateway, which proxies the S3 `PutObject` operation and uploads the file to a private S3 bucket.

This approach works, but it is limited by API Gateway's 10 MB maximum payload size. It is therefore unsuitable for large files.

### API Gateway, Lambda, and S3 pre-signed URL

__EXAM__ A better architecture is:

1. The client asks API Gateway to initiate an upload.
2. API Gateway invokes a Lambda function.
3. Lambda generates an S3 pre-signed URL.
4. The URL is returned to the client through API Gateway.
5. The client uses the pre-signed URL to upload the file directly to S3.

The file does not pass through API Gateway. This avoids its 10 MB payload limit and allows uploads of much larger files.

The instructor describes this as a better solution architecture because each component handles the task it is suited for. It adds a Lambda function but scales better.

## API Gateway endpoint types

There are three endpoint types:

### Edge-Optimized
- The default endpoint type.
- Requests are routed through CloudFront edge locations to improve latency for global clients.
- The API Gateway itself remains in one AWS Region.

### Regional
- Intended for clients within the same Region.
- Can be combined manually with CloudFront when more control over caching and distribution is needed.

### Private
- Accessible only within a VPC.
- Uses an Elastic Network Interface (ENI).
- Requires a resource policy to control access.

## API Gateway caching

API Gateway can cache responses to reduce calls to the backend.

When a client makes a request:
1. API Gateway checks its cache.
2. If the response is cached, it returns the cached response.
3. If there is a cache miss, API Gateway queries the backend and stores the result.

Cache configuration:
- Default TTL is 300 seconds (five minutes).
- TTL can be set to zero to disable caching or up to one hour.
- Caches are configured per stage.
- Individual methods can override the stage's cache settings.
- Clients can request cache invalidation using `Cache-Control: max-age=0`, with the appropriate IAM authorization.
- Administrators can flush the entire cache.
- The cache can be encrypted.
- Cache capacity ranges from 0.5 GB to 237 GB.

## API Gateway errors

### 4xx: Client errors
- **400 Bad Request:** The request is invalid.
- **403 Access Denied:** Access is denied, or a web application firewall may have filtered the request.
- **429 Too Many Requests:** A quota has been exceeded or API Gateway throttling has occurred.

### 5xx: Server-side errors
- **502 Bad Gateway:** Often caused by invalid output from a Lambda function; occasionally associated with out-of-order invocations under heavy load.
- **503 Service Unavailable:** The backend cannot respond.
- **504 Integration Failure:** The integration failed, such as when the API Gateway request times out after approximately 29 seconds.

## API Gateway security

API Gateway supports several security features:

- **SSL certificates:** Certificates can be loaded onto API Gateway, with Route 53 used to define a CNAME.
- **Resource policies:** Control which accounts, IP addresses, CIDR blocks, VPCs, or VPC endpoints can access the API.
- **IAM execution roles:** Allow API Gateway to invoke backend services, such as Lambda functions.
- **CORS:** Controls which domains can call an API from a browser, when the client respects the browser security rules.

## API Gateway authentication

There are three authentication approaches:

### IAM authentication
- Useful for access within an organization's infrastructure.
- Uses IAM credentials passed in the request header through Signature Version 4 (SigV4).

### Lambda authorizers
- Previously called custom authorizers.
- A Lambda function validates a custom authentication token.
- Can be used for mechanisms such as OAuth, SAML, or third-party authentication.
- The developer must implement the token verification logic.

### Cognito User Pools
- The client first authenticates with a Cognito User Pool.
- Cognito returns an authentication token.
- The client sends that token to API Gateway.
- API Gateway verifies the token using its Cognito integration.
- If valid, API Gateway invokes the Lambda function and passes the caller's identity to it.

## Logging, monitoring, and tracing

### CloudWatch Logs
- Logging can be enabled at the stage level.
- Log levels include ERROR and INFO.
- Full request and response data can be logged to help troubleshoot problems.

### Access logs
- API Gateway access logs are customizable.
- They can be sent to CloudWatch Logs or Amazon Data Firehose.

### CloudWatch metrics
Metrics are available by stage. Detailed metrics can include:
- Integration latency.
- Overall latency.
- Cache hit count.
- Cache miss count.

These metrics help evaluate API Gateway performance and caching.

### X-Ray
X-Ray provides request tracing, including latency and errors.

Enabling X-Ray on both API Gateway and Lambda provides an end-to-end view of how requests move through the architecture.

__QUESTION_START__
What are the main capabilities API Gateway adds when exposing an API, beyond simply forwarding requests to a backend?
__QUESTION_ANSWER__
It provides API versioning, authorization, API keys and usage plans, throttling, scaling, request/response transformations, OpenAPI support, and CORS.
__QUESTION_END__

__QUESTION_START__
How do API Gateway stages and Lambda aliases work together to support deployment and rollback?
__QUESTION_ANSWER__
Stages such as dev, test, and prod represent API deployments. A stage can point to a Lambda alias, and the alias can point to a function version. API deployment history allows rollback to an earlier deployment.
__QUESTION_END__

__QUESTION_START__
What are the three API Gateway endpoint types, and when would each be appropriate?
__QUESTION_ANSWER__
Edge-Optimized routes through CloudFront edge locations for global clients; Regional serves clients in the same Region and can be combined with CloudFront; Private is accessible within a VPC using an ENI and resource policy.
__QUESTION_END__

__QUESTION_START__
How does API Gateway caching reduce backend traffic, and what control do administrators and clients have over the cache?
__QUESTION_ANSWER__
API Gateway returns cached responses instead of calling the backend. The default TTL is 300 seconds. Administrators can flush the cache, while authorized clients can request invalidation using Cache-Control: max-age=0.
__QUESTION_END__

__QUESTION_START__
How do API Gateway's 4xx and 5xx errors help identify whether a failure is client-side or backend-side?
__QUESTION_ANSWER__
4xx indicates a client-side issue, such as a bad request, access denial, or throttling. 5xx indicates a server-side or integration issue, such as bad Lambda output, an unavailable backend, or a timeout.
__QUESTION_END__

__QUESTION_START__
__EXAM__ Why expose an AWS service API through API Gateway, and what are two examples of this integration?
__QUESTION_ANSWER__
It provides a controlled API layer with features such as authentication and rate control. Examples include starting a Step Functions workflow and posting a message to SQS.
__QUESTION_END__

__QUESTION_START__
__EXAM__ Why is a Lambda-generated S3 pre-signed URL a better architecture for large uploads than proxying S3 PutObject through API Gateway?
__QUESTION_ANSWER__
API Gateway has a 10 MB payload limit. Lambda can generate a pre-signed URL so the client uploads directly to S3, avoiding that limit and supporting much larger files.
__QUESTION_END__

__QUESTION_START__
__EXAM__ What solution architecture considerations determine whether API Gateway is appropriate for a request?
__QUESTION_ANSWER__
Consider its 29-second request timeout and 10 MB payload limit. Long-running requests or large uploads may need an alternative architecture, such as using Lambda to generate an S3 pre-signed URL.
__QUESTION_END__


__QUESTION_START__
API-G Timeout? 
API-G Max payload?
Lambda Timeout? 
__QUESTION_ANSWER__
API-G timeout is 29 seconds

API-G Max payload - 10MB

Lambda timeout is 3 seconds default up to 15 minutes (according to AI)

__QUESTION_END__


__QUESTION_START__
Why would you add API-G to an Application Load Balancer.
__QUESTION_ANSWER__
This would provide a layer that as rate limiting, caching, user auth, API keys, etc.

You may want to offer an end point to send SQS message.. API-G transformation -> SQS

__QUESTION_END__


__QUESTION_START__
How do invalidate cache?
__QUESTION_ANSWER__
header `Cache-Control: max-age: 0` (requires proper IAM auth)
__QUESTION_END__



__TODO_START__
Build a simple API-G to Lambda to build out your developer story for Kaspien.  Touch on req/res transformation, CORS, Authentication.


Touch stages, deployments and reverts, caching API response.

Will want/need to SSL using xxx.terarychambers.com 

users must be authenticated using one of the API-G options


How do to implement logging API-G

__TODO_END__

# API Gateway – Additional Knowledge

## Usage Plans and API Keys

Usage plans and API keys allow you to offer APIs to customers while measuring and controlling their consumption.

- A usage plan specifies one or more deployed API stages and methods.
- It defines how quickly and how frequently clients can access the API.
- API keys are secret alphanumeric strings distributed to customers to identify individual API clients.
- API Gateway uses API keys to meter and measure client usage.
- Throttling and quota limits can be configured for individual clients.

### Throttling and Quotas

- **Throttling:** Limits the rate at which requests can be submitted.
- **Quota:** Limits the total number of requests permitted over a specified period.
- **HTTP 429 – Too Many Requests:** Can occur when request limits are exceeded.

The instructor discusses throttling at several levels:

- Account level.
- Stage level.
- Method level.
- Individual client level through a usage plan.

Client-side applications should implement:

- A retry mechanism.
- Exponential backoff, progressively increasing the delay between retry attempts.

## WebSocket APIs

WebSocket APIs provide persistent, two-way communication between a client and a server.

The server can push information directly to connected clients, supporting stateful and real-time application use cases.

### Common Use Cases

- Chat applications.
- Collaboration platforms.
- Multiplayer games.
- Financial trading platforms.

WebSocket APIs can integrate with:

- AWS Lambda.
- Amazon DynamoDB.
- HTTP endpoints.

### Example: Chat Application

1. A client establishes a persistent WebSocket connection with API Gateway.
2. API Gateway invokes an `onConnect` Lambda function.
   - The function can persist the connection ID in DynamoDB.
3. A `sendMessage` Lambda function processes messages and can persist them in DynamoDB.
4. An `onDisconnect` Lambda function is invoked when the client disconnects.

### Sending Messages Back to Clients

- Each connection receives a connection ID.
- The connection ID can be stored in DynamoDB.
- API Gateway provides the `@connections` callback mechanism.
- A backend service such as Lambda can post a message to the connection-specific endpoint.

Example:

`POST /@connections/{connectionId}`

API Gateway uses the connection ID to deliver the message to the intended client.

Communication occurs in both directions:

- Client → API Gateway → Backend service.
- Backend service → API Gateway `@connections` endpoint → Client.

## Private APIs

Private API Gateway APIs are accessed through a VPC interface endpoint.

- A single interface endpoint can provide access to multiple private APIs.
- EC2 instances within a private subnet can access a private API through the interface endpoint.

### Two Levels of Access Control

1. **VPC endpoint policy**
   - Controls access through the VPC endpoint.

2. **API Gateway resource policy**
   - Is attached directly to the API Gateway API.
   - Allows or denies access from selected VPCs or VPC endpoints.
   - Can support cross-account access.

Resource policy condition keys include:

- `aws:SourceVpc`
- `aws:SourceVpce`

These conditions allow access to the private API to be restricted to specific VPCs or VPC endpoints.

## __EXAM__ Solution Architecture – Strangler Fig Pattern

The strangler fig pattern modernizes a legacy backend incrementally without breaking existing clients.

API Gateway is placed in front of the legacy backend, providing a consistent interface for existing and modernized services.

### Benefits

API Gateway can introduce additional capabilities without requiring immediate changes to the legacy backend:

- Authentication.
- Throttling.
- Caching.
- AWS WAF integration.

### Payload Transformation

Modern clients and legacy backends may use different data formats.

For example:

- A modern client sends JSON.
- A legacy backend expects XML or SOAP.
- A Lambda function can transform the payload into the format required by the legacy backend.

### Incremental Migration

Rather than replacing the entire legacy backend at once, individual routes can be migrated.

Example:

- `/payments` is migrated to a new Lambda function or ECS service.
- `/users` continues to use the legacy backend.
- API Gateway routes requests to the appropriate backend.

This process is repeated until:

- All routes have been migrated.
- The legacy backend can be retired.
- API Gateway remains the front end for the modernized services.


# API Gateway – Q&A Flashcards

## General Subject Matter

__QUESTION_START__
How do API Gateway usage plans and API keys work together to manage customer access, and how do throttling and quotas differ?
__QUESTION_ANSWER__
Usage plans define access to deployed API stages and methods. API keys identify individual clients and allow usage to be measured. Throttling limits the request rate, while quotas limit the total number of requests within a specified period.
__QUESTION_END__

__QUESTION_START__
What happens when API Gateway returns a 429 Too Many Requests error, and how should the client handle it?
__QUESTION_ANSWER__
A request limit has been exceeded. The client should implement a retry mechanism with exponential backoff, progressively increasing the delay between retries to reduce pressure on the API.
__QUESTION_END__

__QUESTION_START__
How do WebSocket APIs support real-time applications, and how would API Gateway, Lambda and DynamoDB work together in a chat application?
__QUESTION_ANSWER__
WebSocket APIs provide persistent, two-way communication. Lambda handles connections, messages and disconnections, while DynamoDB can store connection IDs and messages. Backend services use the @connections endpoint to push messages to specific connected clients.
__QUESTION_END__

__QUESTION_START__
How can an application privately access an API Gateway API, and what are the two levels of access control?
__QUESTION_ANSWER__
An application accesses the private API through a VPC interface endpoint. A VPC endpoint policy controls access through the endpoint, while an API Gateway resource policy controls access to the API using conditions such as aws:SourceVpc and aws:SourceVpce.
__QUESTION_END__

## Solution Architecture

__QUESTION_START__
__EXAM__ How does the strangler fig pattern use API Gateway to modernize a legacy backend without breaking existing clients?
__QUESTION_ANSWER__
API Gateway provides a consistent front end while individual routes are gradually migrated to modern services such as Lambda or ECS. Legacy routes continue operating, and payload transformations can bridge incompatible formats. Once all routes are migrated, the legacy backend can be retired.
__QUESTION_END__


__QUESTION_START__
What is the Strangler Fig pattern
__QUESTION_ANSWER__
The **Strangler Fig pattern** is a gradual migration strategy for replacing a legacy application without rewriting the entire system at once. You incrementally move functionality into a new application or microservices while the legacy system continues operating.

In AWS, **API Gateway** can act as the routing layer. Initially, requests go to the legacy application. As individual features are migrated, API Gateway routes the corresponding requests to the new services (such as Lambda functions), while unmigrated requests continue going to the legacy application. Eventually, the legacy system can be retired. The primary benefit is reducing migration risk and avoiding a disruptive, all-at-once replacement.

> If I have a legacy app..  I could introduce API-G that is mostly passive.  Over time as I have more features built for the new app, I can migrate one path/route at a time

__QUESTION_END__




__TODO_START__
Build (on paper) a Chat app, utilizing websocket and redis (DynamoDB review costs functionality differences).


__TODO_END__

# AWS AppSync

## What is AWS AppSync?

AWS AppSync is a fully managed service that uses GraphQL to provide applications with access to data from multiple sources.

### GraphQL

GraphQL is a query language that allows applications to request exactly the data they need within a request.

Key capabilities:

- Combines data from one or more data sources.
- Allows clients to request specific data rather than retrieving unnecessary information.
- Integrates with multiple AWS services and external HTTP APIs.

### Supported Data Sources

AppSync can integrate with:

- Amazon DynamoDB (NoSQL).
- Amazon Aurora (relational database).
- Amazon OpenSearch Service.
- HTTP APIs.
- AWS Lambda for custom data sources.

Lambda provides flexibility to connect AppSync to virtually any data source.

### Authentication and Security

AppSync supports multiple authentication mechanisms:

- API keys.
- AWS IAM.
- OpenID Connect (OIDC).
- AWS Lambda authorization.
- Amazon Cognito user pools.

## Real-Time Subscriptions

AppSync supports GraphQL subscriptions that push real-time updates to connected clients over WebSockets.

### Use Cases

- Chat applications.
- Live scores.
- Real-time dashboards.
- Applications requiring live updates across multiple clients.

### How Real-Time Subscriptions Work

1. Clients establish a GraphQL subscription with AppSync.
2. The subscription specifies the events or data updates the client wants to receive (for example, `onNewMessage`).
3. A mutation changes data in the backend.
4. The resolver processes the operation using its configured data source, such as DynamoDB.
5. AppSync automatically pushes the updates to subscribed clients over WebSockets.

AppSync manages the WebSocket connections automatically.

Clients do not need to store or manage connection IDs.

### AppSync vs. API Gateway WebSocket APIs

Both services support real-time communication, but they differ in connection management.

| Feature | AppSync | API Gateway WebSocket API |
|---|---|---|
| Communication | GraphQL subscriptions | WebSocket API |
| Connection management | Managed automatically | Developer manages connections |
| Connection IDs | No manual management required | Must manage connection IDs |
| Real-time updates | Built-in subscriptions | Requires backend implementation |

AppSync provides a higher-level managed solution for GraphQL subscriptions, whereas API Gateway WebSocket APIs provide a more direct, lower-level communication channel.

## AppSync Architecture

AppSync acts as the central interface between client applications and their data sources.

### Client Applications

AppSync can serve:

- Mobile applications.
- Web applications.
- Real-time dashboards.
- Applications requiring offline synchronization.

### GraphQL Schemas and Resolvers

Within AppSync:

- **GraphQL schemas** define the available data types and operations.
- **Resolvers** determine how to retrieve or modify data from the configured data sources.

Resolvers connect GraphQL operations to the appropriate backend services.

### Data Sources

Resolvers can retrieve or modify data using:

- DynamoDB.
- Aurora.
- OpenSearch Service.
- Lambda.
- HTTP endpoints, including public HTTP APIs.

### Monitoring

AppSync can be monitored using:

- Amazon CloudWatch metrics.
- Amazon CloudWatch logs.

## __EXAM__ AWS AppSync – Exam Considerations

The instructor specifically highlights AppSync for scenarios involving:

- GraphQL APIs.
- Applications requiring access to real-time data.
- Real-time subscriptions and updates delivered over WebSockets.


__QUESTION_START__
What is AWS AppSync, how does GraphQL work, and what types of data sources can AppSync combine?
__QUESTION_ANSWER__
AppSync is a managed GraphQL service that lets applications request exactly the data they need. It can combine data from DynamoDB, Aurora, OpenSearch, Lambda and HTTP APIs.
__QUESTION_END__

__QUESTION_START__
How do GraphQL subscriptions provide real-time updates to multiple clients through AppSync?
__QUESTION_ANSWER__
Clients subscribe to events through GraphQL. When a backend mutation changes data, AppSync processes it through a resolver and automatically pushes updates to subscribers over WebSockets.
__QUESTION_END__

__QUESTION_START__
What is the difference between AppSync subscriptions and API Gateway WebSocket APIs regarding connection management?
__QUESTION_ANSWER__
AppSync automatically manages WebSocket connections through GraphQL subscriptions. API Gateway WebSocket APIs require developers to manage connection IDs and implement the backend messaging mechanism.
__QUESTION_END__

__QUESTION_START__
How do GraphQL schemas, resolvers and data sources work together within AppSync?
__QUESTION_ANSWER__
Schemas define available data types and operations. Resolvers determine how operations interact with data sources such as DynamoDB, Aurora, OpenSearch, Lambda and HTTP endpoints.
__QUESTION_END__

__QUESTION_START__
__EXAM__ When should you choose AWS AppSync in an AWS architecture or exam scenario?
__QUESTION_ANSWER__
Choose AppSync when an application requires __GraphQL__ APIs, precise data queries, integration across multiple data sources, or real-time client updates through GraphQL subscriptions.
__QUESTION_END__


__TODO_START__
Build chat app (maybe on paper) to compare AppSync to API-G for chat

__TODO_END__

# Amazon Route 53 – DNS Records and Routing Policies

## DNS Record Types

- **A:** Maps a hostname to an IPv4 address.
- **AAAA:** Maps a hostname to an IPv6 address.
- **CNAME:** Maps a hostname to another hostname. __IMPORTANT__
  - Cannot be created at the zone apex (root domain), such as `example.com`.
  - Can be created for a subdomain, such as `www.example.com`.
- **NS:** Identifies the name servers for a hosted zone and controls how traffic is routed to the domain.

__EXAM__ The instructor states that these are the record types to focus on for the Solutions Architect Professional exam.

### A Record Example

1. A client queries Route 53 for `example.com`.
2. Route 53 returns the public IPv4 address of an EC2 instance.
3. The client uses that IP address to connect to the EC2 instance.

## CNAME vs. Alias Records

AWS resources such as load balancers and CloudFront distributions expose AWS hostnames. You may want to access those resources using your own domain name.

### CNAME

- Maps one hostname to another hostname.
- Can point to a hostname outside AWS.
- Works for non-root domains, such as `app.mydomain.com`.
- Cannot be used for the root domain, such as `mydomain.com`.

### Alias

- Maps a hostname to a supported AWS resource or another Route 53 record in the same hosted zone.
- Works for both root and non-root domains.
- Has no additional charge for alias queries to supported AWS resources.
- Supports native health evaluation.

For example, an alias record can map `mydomain.com` to an Elastic Load Balancer, solving the problem of using a root domain with a load balancer.

### Supported Alias Targets Discussed

- Elastic Load Balancers.
- CloudFront distributions.
- API Gateway.
- Elastic Beanstalk environments.
- S3 website endpoints.
- VPC interface endpoints.
- AWS Global Accelerator.
- Other Route 53 records in the same hosted zone.

The instructor notes that an alias record cannot point directly to an EC2 DNS name.

## TTL (Time to Live)

TTL determines how long a DNS response can be cached before it needs to be refreshed.

While the cached record remains valid, the client continues using the previously returned IP address.

### High TTL

Example: 24 hours.

- Fewer DNS queries to Route 53.
- Lower query traffic and potentially lower costs.
- DNS changes can take longer to reach clients.
- Clients may continue using outdated records until the cached TTL expires.

### Low TTL

Example: 60 seconds.

- More frequent DNS queries.
- Potentially higher query costs.
- DNS changes reach clients sooner.
- Easier to change records without clients retaining outdated values for long periods.

TTL is mandatory for standard DNS records. Alias records do not require you to specify a TTL.

## Routing Policies

### Simple Routing

Routes traffic to a single resource or returns multiple values from the same record.

- If multiple values are returned, the client can choose one.
- The instructor distinguishes simple routing from the routing policies that support associated health checks.

### Weighted Routing

Controls the proportion of DNS traffic directed to each resource.

Example:

- First EC2 instance: 70%.
- Second EC2 instance: 20%.
- Third EC2 instance: 10%.

Weighted records can be associated with health checks to avoid directing traffic to unhealthy resources.

Use cases include:

- Distributing traffic between regions.
- Testing different application versions.
- Gradually shifting traffic between resources.

### Latency-Based Routing

Routes users to the AWS region offering the lowest network latency.

- Routing is based on latency rather than geographic proximity alone.
- A user in Germany could be routed to the United States if that region provides lower latency.
- Health checks can provide failover capabilities.

Example:

Two Application Load Balancers are deployed in `us-east-1` and `ap-southeast-1`. Users around the world are routed to the region offering the lowest latency.

### Failover Routing

Provides an active-passive routing model.

- A primary record points to the active resource.
- A secondary record points to the disaster recovery resource.
- A health check monitors the primary resource.
- If the primary resource fails, Route 53 returns the secondary resource in DNS responses.

### Geolocation Routing

Routes traffic based on the user's geographic location rather than network latency.

Locations can be defined by:

- Continent.
- Country.
- US state.

When locations overlap, the most specific matching location is selected.

A default record should be configured for users whose locations do not match a specific record.

Geolocation records can be associated with health checks.

Use cases include:

- Website localization.
- Restricting content distribution.
- Geographic distribution of traffic.

Example:

- German users receive one record.
- French users receive another record.
- All other users receive the default record.

### Geoproximity Routing

Routes traffic based on the geographic locations of both users and resources.

A bias value changes the geographic area from which a resource attracts traffic.

- Positive bias, from 1 to 99, expands the area and attracts more traffic.
- Negative bias, from -1 to -99, shrinks the area and attracts less traffic.
- Zero bias leaves the geographic boundary unadjusted.

Resources can be AWS or non-AWS resources. For non-AWS resources, latitude and longitude must be specified.

The instructor explains configuring geoproximity routing through Route 53 Traffic Flow.

Example:

If two resources are located in the eastern and western United States, increasing the eastern resource's bias shifts the geographic boundary toward the western resource. More users are then routed to the eastern resource.

### Multi-Value Answer Routing

Returns multiple resource values in response to a DNS query.

- Records can be associated with health checks.
- Route 53 can return up to eight healthy records per query.
- Multiple healthy IP addresses can be returned to clients.

Multi-Value Answer routing provides a form of load distribution but is not a replacement for a load balancer.

### IP-Based Routing

Routes traffic based on the client's IP address.

- Define client IP ranges using CIDR blocks.
- Associate each location or CIDR block with a specific record.
- Route clients to the endpoint associated with their IP range.

Use cases include:

- Optimizing performance when client IP ranges are known.
- Reducing network costs.
- Routing users from a specific internet service provider to a designated endpoint.

Example:

- CIDR block 1 routes to `1.2.3.4`.
- CIDR block 2 routes to `5.6.7.8`.

## Route 53 Traffic Flow

Traffic Flow simplifies the creation and maintenance of complex routing configurations.

- Provides a visual editor.
- Supports complex routing decision trees.
- Supports geoproximity configurations.
- Saves configurations as traffic flow policies.
- Policies can be applied to different hosted zones.
- Policies support versioning.


# Amazon Route 53 – Q&A Flashcards

## General Subject Matter

__QUESTION_START__
What are the four DNS record types covered in the lecture, and what is the purpose of each?
__QUESTION_ANSWER__
A maps hostnames to IPv4 addresses. AAAA maps hostnames to IPv6 addresses. CNAME maps one hostname to another. NS identifies the name servers for a hosted zone.
__QUESTION_END__

__QUESTION_START__
How do CNAME and alias records differ, and how would you map a root domain to an AWS load balancer?
__QUESTION_ANSWER__
CNAME maps one hostname to another but cannot be used at the zone apex. An alias supports root and non-root domains and can point to a supported AWS resource such as an Elastic Load Balancer.
__QUESTION_END__

__QUESTION_START__
How does choosing a high or low TTL affect DNS traffic, costs and the propagation of record changes?
__QUESTION_ANSWER__
A high TTL reduces DNS queries but keeps outdated records cached longer. A low TTL allows changes to reach clients sooner but increases DNS queries and potential costs.
__QUESTION_END__

__QUESTION_START__
How do simple, weighted, latency-based and failover routing policies differ in purpose?

__geolocation__


__QUESTION_ANSWER__
Simple returns values for a resource. Weighted distributes traffic by assigned proportions. Latency-based selects the lowest-latency region. Failover switches from a primary to a secondary resource when the primary fails.
__QUESTION_END__

__QUESTION_START__
How do geolocation, geoproximity, Multi-Value Answer and IP-based routing differ in how they select resources?
__QUESTION_ANSWER__
Geolocation uses the user's location. Geoproximity uses geographic proximity and bias. Multi-Value Answer returns up to eight healthy records. IP-based routing uses client CIDR blocks.
__QUESTION_END__

## Exam-Specific

__QUESTION_START__
__EXAM__ Which DNS record types did the instructor identify as necessary to know for the Solutions Architect Professional exam?
__QUESTION_ANSWER__
A, AAAA, CNAME and NS. The instructor specifically identifies these four record types as the exam focus.
__QUESTION_END__

## Question Breakdown

| Category | Count |
|---|---:|
| Solution Architecture related | 0 |
| Exam-specific | 1 |
| General subject matter | 5 |
| Total flashcards | 6 |

### Explanation

- **Solution Architecture (0):** The instructor provides routing examples and use cases but does not explicitly introduce a Solution Architecture discussion.
- **Exam-specific (1):** The instructor explicitly identifies the DNS record types to study for the Solutions Architect Professional exam. This is one distinct exam topic.
- **General subject matter (5):** The questions cover DNS record types, CNAME versus alias, TTL, and the eight routing policies discussed in the lecture.

The exam mention refers to the record types to study, rather than a separate Solution Architecture discussion, so it is counted only once.


__TODO_START__
Review alias dns records.. maps only to aws resource.. this  is a specific thing to aws? can map root domain name (example.com)?

TTL not required for ALIAS - why? (important)

Look at fail-over routing.. How often are health checks done?  If they are infrequent then it would seem so useful?  If there is a failure it should be detected and resolved.  If it's frequent, is that expensive?


the question above mentions routing policies but doesn't mention geolocation routing
geoproximity

understand geoproximity the diagram kinda made sense but it wasn't clear that west coast users would go to the west coast.. or I missed it

__TODO_END__


Note

# Amazon Route 53 – Hosted Zones, DNS Logging and Health Checks

## 1. Hosted Zones

A hosted zone is a container of DNS records that defines how to route traffic to a domain and its subdomains.

There are two types of hosted zones:

### Public Hosted Zone
- Allows the internet to resolve DNS records for public domains.
- Example targets include:
  - Public IP address of an EC2 instance.
  - Application Load Balancer (ALB).
  - CloudFront distribution.
  - S3 static website.

### Private Hosted Zone
- Used for private DNS resolution within associated VPCs.
- Only VPCs associated with the private hosted zone can resolve its records.
- Associated VPCs can also belong to other AWS accounts.
- Useful for mapping private DNS names to:
  - Private IP addresses of EC2 instances.
  - Private IP addresses of database instances.
  - Internal services.

A private hosted zone can use the same domain name as a public hosted zone, such as `example.com`.

## 2. Split-View DNS (Split-Horizon DNS)

__EXAM__ **Solutions Architecture**

Split-view DNS allows the same domain name to be used for both internal and external purposes.

The public and private hosted zones have the exact same domain name but can contain records with different values.

### Example

Both hosted zones are named `example.com`.

| DNS record | Public hosted zone | Private hosted zone |
|---|---|---|
| app.example.com | Public IP of an EC2 instance | Private IP of another EC2 instance |
| db.example.com | No record | Private IP of an internal database |

### Query from outside the VPC
- The client queries `app.example.com`.
- The public hosted zone returns the public IP address.
- The client connects to the public-facing EC2 instance.
- If the client queries `db.example.com`, the record cannot be resolved because it does not exist in the public hosted zone.
- The query is not forwarded to the private hosted zone.

### Query from inside the VPC
- A system such as an EC2 instance or Amazon WorkSpaces queries `app.example.com`.
- The associated private hosted zone returns the private IP address.
- The client connects to the internal EC2 instance.

The same DNS query can therefore return different IP addresses depending on where the query originates.

### Use cases
- Serve different content to internal and external users.
- Use different authentication mechanisms for internal and external users.
- Separate public-facing applications from internal services.

__EXAM__ The instructor explicitly mentions that split-view DNS can appear on the exam.

## 3. VPC Settings for Private Hosted Zones

When using a private hosted zone, the instructor identifies two VPC settings that must be enabled:

- `enableDnsHostnames`
- `enableDnsSupport`

## 4. DNSSEC

DNSSEC stands for DNS Security Extensions.

It is a protocol used to:
- Verify the integrity of DNS data.
- Verify the origin of DNS data.
- Help protect against man-in-the-middle attacks involving DNS.

Route 53 supports:
- DNSSEC for domain registration.
- DNSSEC signing.

DNSSEC signing works with public hosted zones only.

## 5. Using Route 53 with a Third-Party Registrar

You do not need to register your domain with AWS to use Route 53 as your DNS provider.

For example:
- Purchase a domain through a third-party registrar.
- Create a public hosted zone in Route 53.
- Update the domain's name server (NS) records at the registrar to point to the Route 53 name servers.

The domain remains registered with the third-party registrar, while Route 53 handles DNS resolution.

## 6. DNS Query Logging

DNS query logging helps identify which domain names are being queried and where the queries originate.

### Public DNS Query Logging
- Logs internet DNS queries made against public hosted zones.
- Logs are sent to Amazon CloudWatch Logs.
- The instructor specifies that the CloudWatch Logs configuration is in `us-east-1`.

### Route 53 Resolver Query Logging
- Logs DNS queries originating from VPCs and resolver endpoints.
- Useful for understanding how internal systems, such as EC2 instances in private subnets, resolve internal service names.

Supported logging destinations:
- Amazon CloudWatch Logs.
- Amazon S3.
- Amazon Data Firehose.

Resolver query logging configurations can be shared with other AWS accounts using AWS Resource Access Manager (AWS RAM).

## 7. Route 53 Health Checks

Route 53 provides public health checks that can be associated with DNS records to enable automatic DNS failover.

### Example
- Deploy two Application Load Balancers in two different AWS Regions.
- Configure health checks to monitor the ALBs.
- Associate the health checks with the corresponding DNS records.
- Route 53 can automatically fail over DNS traffic based on the health of the resources.

### Three Types of Health Checks

#### Endpoint Health Checks
Monitor the health of an endpoint, such as:
- An application.
- A server.
- An AWS resource.

#### Calculated Health Checks
- Monitor the status of other health checks.
- Determine health based on the results of those health checks.

#### CloudWatch Alarm Health Checks
- Monitor CloudWatch alarms.
- Provide flexibility because the alarm can be configured around different metrics and thresholds.
- Particularly useful for monitoring private resources.

Examples mentioned by the instructor:
- DynamoDB metrics.
- RDS metrics.
- Custom CloudWatch metrics.

### CloudWatch Metrics
All Route 53 health checks publish CloudWatch metrics that can be used for monitoring.


# Amazon Route 53 – Q&A Flashcards

## General Subject Matter

__QUESTION_START__
What is a Route 53 hosted zone, and what are the differences between public and private hosted zones?
__QUESTION_ANSWER__
A hosted zone is a container of DNS records used to route traffic for a domain and its subdomains.

- Public hosted zone: Allows internet clients to resolve public DNS records.
- Private hosted zone: Allows associated VPCs to resolve private DNS records, such as the private IP addresses of EC2 instances and internal databases.

Private hosted zones can also be associated with VPCs in other AWS accounts.
__QUESTION_END__

__QUESTION_START__
Which two VPC settings must be enabled when using a Route 53 private hosted zone?
__QUESTION_ANSWER__
- enableDnsHostnames
- enableDnsSupport
__QUESTION_END__

__QUESTION_START__
What is DNSSEC, what does it protect against, and which Route 53 hosted zones support DNSSEC signing?
__QUESTION_ANSWER__
DNSSEC (DNS Security Extensions) verifies the integrity and origin of DNS data, helping protect against DNS-related man-in-the-middle attacks.

Route 53 supports DNSSEC signing for public hosted zones only.
__QUESTION_END__

__QUESTION_START__
How can you use Route 53 as your DNS provider if your domain is registered with a third-party registrar?
__QUESTION_ANSWER__
Create a public hosted zone in Route 53 and update the domain's NS records at the third-party registrar to point to the Route 53 name servers.

The domain can remain registered with the third-party registrar.
__QUESTION_END__

__QUESTION_START__
What is the difference between public DNS query logging and Route 53 Resolver query logging, and where can each send logs?
__QUESTION_ANSWER__
- Public DNS query logging: Logs internet queries against public hosted zones and sends them to CloudWatch Logs in us-east-1.
- Resolver query logging: Logs queries originating from VPCs and resolver endpoints. Logs can be sent to CloudWatch Logs, Amazon S3 or Amazon Data Firehose.

Resolver query logging configurations can be shared with other accounts using AWS RAM.
__QUESTION_END__

__QUESTION_START__
What are the three types of Route 53 health checks, and what does each monitor?
__QUESTION_ANSWER__
- Endpoint health checks: Monitor the health of an application, server or endpoint.
- Calculated health checks: Monitor the status of other health checks.
- CloudWatch alarm health checks: Monitor CloudWatch alarms, allowing health to be determined using metrics and thresholds, including for private resources.

All three types publish CloudWatch metrics.
__QUESTION_END__

## __EXAM__ Solutions Architecture

__QUESTION_START__
__EXAM__ What is split-view DNS (split-horizon DNS), and how can Route 53 return different IP addresses for the same domain name to internal and external clients?
__QUESTION_ANSWER__
Create a public hosted zone and a private hosted zone with the same domain name, such as example.com, but configure different record values.

For example:
- An external client querying app.example.com receives the public IP address from the public hosted zone.
- An internal client in an associated VPC querying app.example.com receives the private IP address from the private hosted zone.

A record that exists only in the private hosted zone cannot be resolved by an internet client.

This allows internal and external users to access different applications, content or authentication mechanisms using the same domain name.
__QUESTION_END__

# Question Breakdown

| Category | Count |
|---|---:|
| Solutions Architecture | 1 |
| Explicit exam mention | 1 |
| General subject matter | 6 |
| Total unique questions | 7 |

## Solutions Architecture and Exam Question

- Split-view DNS: The instructor explicitly introduces this as a Solutions Architecture discussion and subsequently states that it can appear on the exam.
- This question counts in both categories but is included only once in the total.

## General Subject Matter Questions

1. Hosted zones – Understanding public and private DNS resolution.
2. VPC DNS settings – Required settings for private hosted zones.
3. DNSSEC – Purpose and supported hosted zones.
4. Third-party registrar – Delegating DNS management to Route 53.
5. DNS query logging – Differences between public and Resolver logging.
6. Health checks – The three health check types and their purposes.

These questions cover technical explanations provided by the instructor without independently marking them as exam-specific or Solutions Architecture discussions.


__TODO_START__
Public/Private zones - at least consider standing-up both.  You  have a public hosted zone, you could set up a private hosted zone and simple query...  It's probably not worth it, we can take AWS's word for it, but see how it is set up.

Understand the mechanics of DNSSEC... An encrypted UDP payload? I guess?

Why would you log DNS queries?  For monitoring?

Consider setting up DNS health checks.. He said instance fail-over but I suspect there is some time between health checks?
__TODO_END__

# Amazon Route 53 – Health Checks

## 1. Purpose of Route 53 Health Checks

Route 53 health checks monitor mainly public resources, but they can also monitor private resources through CloudWatch alarms.

### Multi-Region High Availability

Consider an application running behind two public load balancers in different AWS Regions:

- `us-east-1`
- `eu-west-1`

Route 53 latency-based routing records can direct users to the Region with the lowest latency.

However, if one Region becomes unavailable, we do not want Route 53 to continue directing users to that Region.

To achieve automated DNS failover:

1. Create a health check for each regional endpoint.
2. Associate each health check with its corresponding Route 53 DNS record.
3. Route 53 uses the health check results when determining which records to return.

## 2. Three Types of Health Checks

| Health check type | What it monitors |
|---|---|
| Endpoint health check | A public application, server or AWS resource |
| Calculated health check | The results of other health checks |
| CloudWatch alarm health check | A CloudWatch alarm, including alarms used to monitor private resources |

Route 53 health checks publish metrics that can be viewed in CloudWatch.

## 3. Endpoint Health Checks

Route 53 uses approximately 15 health checkers distributed around the world to send requests to a public endpoint.

For example, health checkers can send requests to an ALB in `eu-west-1`.

### Supported Protocols

- HTTP
- HTTPS
- TCP

### Health Check Intervals

| Interval | Health check type | Cost |
|---|---|---|
| 30 seconds | Regular health check | Lower |
| 10 seconds | Fast health check | Higher |

### Health Check Thresholds

- You can configure a threshold for determining whether an endpoint is healthy or unhealthy.
- If more than 18% of the health checkers report that the endpoint is healthy, Route 53 considers it healthy.
- Otherwise, Route 53 considers it unhealthy.
- You can select the locations from which health checks are performed.

### HTTP and HTTPS Response Validation

- The endpoint must return a `2xx` or `3xx` status code for the health check to pass.
- For text-based responses, Route 53 can search for specific text within the first 5,120 bytes of the response.

### Network Requirements

Route 53 health checkers must be able to reach the endpoint.

If an ALB or another public endpoint restricts incoming requests, it must allow requests from the Route 53 health checkers' IP address ranges.

## 4. Calculated Health Checks

Calculated health checks combine the results of multiple health checks into a single parent health check.

### Example

Three EC2 instances are monitored individually:

- EC2 instance 1 → Child health check 1
- EC2 instance 2 → Child health check 2
- EC2 instance 3 → Child health check 3

A parent calculated health check evaluates the results of the three child health checks.

The conditions can include:

- OR
- AND
- NOT

A calculated health check can monitor up to 255 child health checks.

You can specify how many child health checks must pass for the parent health check to be considered healthy.

### Use Case

The instructor gives website maintenance as an example of using a parent health check to manage the overall health status without causing all individual health checks to fail.

## 5. Monitoring Private Resources

Route 53's public health checkers operate outside your VPC.

Therefore, they cannot directly access private endpoints, such as:

- EC2 instances in private subnets.
- Private VPC resources.
- Private on-premises resources.

### Solution: CloudWatch Alarm Health Checks

Instead of directly checking the private endpoint:

1. Monitor the private resource using a CloudWatch metric.
2. Create a CloudWatch alarm based on the metric.
3. Configure a Route 53 health check to monitor the alarm.
4. When the alarm enters the `ALARM` state, the Route 53 health check becomes unhealthy in the configuration described.

This allows Route 53 to determine the health of a private resource without directly accessing its private endpoint.

### Example

An EC2 instance is running in a private subnet.

- A CloudWatch metric monitors the instance.
- A CloudWatch alarm monitors the metric against a configured threshold.
- Route 53 monitors the CloudWatch alarm.
- If the alarm enters the `ALARM` state, the Route 53 health check becomes unhealthy.

## 6. CloudWatch Metrics

Route 53 health checks publish their own CloudWatch metrics, which can be used to monitor health check status.


# Amazon Route 53 – Health Checks – Q&A Flashcards

## General Subject Matter

__QUESTION_START__
What are the three types of Route 53 health checks, and what does each monitor?
__QUESTION_ANSWER__
- Endpoint health checks: Monitor public applications, servers or AWS resources.
- Calculated health checks: Monitor the results of other health checks.
- CloudWatch alarm health checks: Monitor CloudWatch alarms, allowing health checks for private resources.
__QUESTION_END__

__QUESTION_START__
How do Route 53 endpoint health checks determine whether a public endpoint is healthy?
__QUESTION_ANSWER__
- Approximately 15 health checkers distributed around the world send requests to the endpoint.
- If more than 18% of the health checkers report that the endpoint is healthy, Route 53 considers it healthy.
- HTTP and HTTPS health checks require a 2xx or 3xx response.
- Route 53 can also check the first 5,120 bytes of a text-based response for specific text.
- The endpoint must allow incoming requests from the Route 53 health checkers' IP address ranges.
__QUESTION_END__

__QUESTION_START__
What protocols and intervals are supported by Route 53 endpoint health checks?
__QUESTION_ANSWER__
Supported protocols:
- HTTP
- HTTPS
- TCP

Supported intervals:
- 30 seconds: Regular health check.
- 10 seconds: Fast health check, at a higher cost.
__QUESTION_END__

__QUESTION_START__
What is a Route 53 calculated health check, and how does it determine the health of multiple resources?
__QUESTION_ANSWER__
A calculated health check combines the results of multiple child health checks into a single parent health check.

- It can monitor up to 255 child health checks.
- Conditions can include AND, OR and NOT.
- You can specify how many child health checks must pass for the parent to be healthy.
__QUESTION_END__

__QUESTION_START__
How can Route 53 monitor the health of a private resource that its public health checkers cannot directly access?
__QUESTION_ANSWER__
Use a CloudWatch alarm health check:

1. Monitor the private resource using a CloudWatch metric.
2. Create a CloudWatch alarm based on the metric.
3. Configure a Route 53 health check to monitor the alarm.
4. When the alarm enters the ALARM state, the Route 53 health check becomes unhealthy in the configuration described.

This allows Route 53 to monitor private resources without directly accessing their private endpoints.
__QUESTION_END__

# Question Breakdown

| Category | Count |
|---|---:|
| Solutions Architecture | 0 |
| Explicit exam mention | 0 |
| General subject matter | 5 |
| Total unique questions | 5 |

## General Subject Matter Questions

1. Three health check types – Understand the purpose of each type.
2. Endpoint health checks – Understand global health checkers, response validation, thresholds and network requirements.
3. Protocols and intervals – Understand supported protocols and regular versus fast health checks.
4. Calculated health checks – Understand parent and child health checks and how their results are combined.
5. Private resource monitoring – Understand how CloudWatch metrics and alarms allow Route 53 to monitor private resources.

## Exam and Solutions Architecture Classification

- The instructor does not explicitly mention the exam.
- The instructor discusses a multi-Region high-availability example, but does not explicitly introduce it as a Solutions Architecture discussion.
- No additional questions have been classified as exam-specific or Solutions Architecture questions.
- No __EXAM__ markers have been added.


__TODO_START__
Health check that monitors cWatch?  Don't necessarily need to set-up, but have a look to see what it would take.

What are the costs of health checks?


__TODO_END__

# Amazon Application Recovery Controller (ARC)

## 1. Purpose of ARC

Amazon Application Recovery Controller (ARC) helps you recover quickly when an Availability Zone (AZ) or an AWS Region fails.

The instructor discusses three capabilities:

- Zonal shift
- Zonal autoshift
- Routing control

## 2. Zonal Shift and Zonal Autoshift

### Zonal Shift
- Moves traffic away from an impaired Availability Zone.
- Shifts traffic to healthy Availability Zones within the same AWS Region.
- Assumes the application is already deployed across multiple AZs.

### Zonal Autoshift
- Allows AWS to shift traffic away from an impaired AZ automatically.
- Reduces the need for you to initiate the shift manually.

The distinction is that zonal shift is initiated by you, whereas zonal autoshift is handled by AWS.

## 3. Routing Control

Routing control provides on-off switches that can be used to fail DNS traffic over to another AWS Region.

### Example
- Region A is the active Region.
- Region B is the standby Region.
- If Region A becomes unavailable, you change the routing control switch.
- Route 53 directs users to Region B.

Unlike zonal shift, which moves traffic within a Region, this example uses routing control to switch traffic between Regions.

## 4. __EXAM__ Solutions Architecture – Route 53 vs. Global Accelerator vs. ARC

The instructor compares three options for directing users to a healthy Region.

| Feature | Route 53 | Global Accelerator | ARC routing control |
|---|---|---|---|
| Failover initiation | Automatic, based on health checks | Automatic, based on endpoint health | Manually change the routing control switch |
| How traffic is redirected | DNS answer changes | Rerouting at the edge | Route 53 DNS answer changes |
| DNS change required | Yes | No | Yes |
| DNS TTL considerations | Cached answers may remain until TTL expires | No DNS change to wait for | Cached answers may remain until TTL expires |

### Route 53
- Health checks automatically trigger DNS failover.
- Route 53 changes the DNS answer to direct users to a healthy endpoint.
- DNS caching and TTL can delay when clients receive the new answer.

### Global Accelerator
- Automatically reroutes traffic based on endpoint health.
- Users continue to use the same anycast IP addresses.
- Rerouting happens at the edge without requiring a DNS change.

### ARC Routing Control
- You decide when to initiate the Region switch.
- You change an on-off routing control switch.
- Route 53 then directs users to the newly active Region.
- The instructor emphasizes ARC for reliable Region switching and disaster recovery plans.

### __EXAM__ When to Choose Each Service

- **Route 53:** Simple DNS failover.
- **Global Accelerator:** Fast failover, static IP addresses and use of the AWS network.
- **ARC:** Reliable Region switching and more comprehensive disaster recovery plans.


# Amazon Application Recovery Controller (ARC) – Q&A Flashcards

## General Subject Matter

__QUESTION_START__
What is the difference between Route 53 ARC zonal shift and zonal autoshift?
__QUESTION_ANSWER__
- Zonal shift: You initiate the movement of traffic away from an impaired Availability Zone to healthy AZs within the same Region.
- Zonal autoshift: AWS automatically shifts traffic away from an impaired AZ.

Both operate within a Region.
__QUESTION_END__

__QUESTION_START__
What is ARC routing control, and how does it support a multi-Region disaster recovery setup?
__QUESTION_ANSWER__
Routing control provides on-off switches that allow you to control DNS failover between Regions.

For example, if Region A is active and Region B is on standby, you can change the routing control switch to direct users to Region B through Route 53.
__QUESTION_END__

## __EXAM__ Solutions Architecture

__QUESTION_START__
How do Route 53, Global Accelerator and ARC routing control differ in how they fail traffic over to a healthy Region?
__QUESTION_ANSWER__
- Route 53: Automatically changes DNS answers based on health checks. DNS TTL and caching can delay the transition.
- Global Accelerator: Automatically reroutes traffic based on endpoint health at the edge, using the same anycast IP addresses without changing DNS.
- ARC routing control: You initiate the Region switch using an on-off switch. Route 53 then changes the DNS answer, so DNS caching and TTL still apply.
__QUESTION_END__

__QUESTION_START__
When should you choose Route 53, Global Accelerator or ARC for failover and disaster recovery?
__QUESTION_ANSWER__
- Route 53: When you need simple, automatic DNS failover.
- Global Accelerator: When you need fast failover, static IP addresses and the AWS network.
- ARC: When you need reliable Region switching and more comprehensive disaster recovery plans.
__QUESTION_END__

# Question Breakdown

| Category | Count |
|---|---:|
| Solutions Architecture | 2 |
| Explicit exam mention | 0 |
| General subject matter | 2 |
| Total unique questions | 4 |

## Solutions Architecture Questions

1. Failover mechanisms – Compare automatic health-based failover, DNS changes, TTL and edge rerouting.
2. Service selection – Choose between Route 53, Global Accelerator and ARC based on the recovery requirements.

The instructor explicitly compares the services and explains when to choose each one. These are classified as Solutions Architecture questions.

## General Subject Matter Questions

1. Zonal shift vs. zonal autoshift – Understand who initiates the shift and where traffic moves.
2. Routing control – Understand the purpose of the on-off switches and how they support Region failover.

## Explicit Exam Mentions

The instructor does not explicitly mention the exam in this lecture. The __EXAM__ markers identify the Solutions Architecture discussion only.

# Amazon Route 53 – Hybrid DNS, Resolver Endpoints and DNS Firewall

## 1. Hybrid DNS Overview

Hybrid DNS allows DNS queries to be resolved between an AWS VPC and external private networks, such as:

- Another VPC connected through VPC peering.
- An on-premises network connected through AWS Direct Connect.
- An on-premises network connected through AWS VPN.

### Default Route 53 Resolver Behavior

Each VPC uses the Route 53 Resolver to resolve DNS queries.

By default, the resolver can answer queries for:

- Local EC2 instance DNS names.
- Records in associated Route 53 private hosted zones.
- Public DNS names using public DNS servers on the internet.

However, if an AWS VPC and an external private network need to resolve each other's private DNS names, you need hybrid DNS.

## 2. Route 53 Resolver Endpoints

Hybrid DNS uses two types of resolver endpoints:

- Inbound endpoint.
- Outbound endpoint.

### Inbound Endpoint

An inbound endpoint allows DNS resolvers in external networks to forward DNS queries into the Route 53 Resolver.

This allows external systems, such as on-premises servers, to resolve:

- EC2 instance DNS names.
- Records in Route 53 private hosted zones.

The direction is:

**On-premises DNS resolver → Inbound endpoint → Route 53 Resolver → AWS DNS records**

### Outbound Endpoint

An outbound endpoint allows the Route 53 Resolver to conditionally forward DNS queries to external DNS resolvers, such as on-premises DNS servers.

It uses resolver rules to determine which queries should be forwarded.

The direction is:

**AWS Route 53 Resolver → Outbound endpoint → On-premises DNS resolver → On-premises DNS records**

### Endpoint Configuration and Capacity

- Endpoints are associated with one or more VPCs in the same Region.
- The instructor recommends creating endpoints in two Availability Zones for high availability.
- Each endpoint uses Elastic Network Interfaces (ENIs) with private IP addresses.
- Each endpoint supports approximately 10,000 queries per second per IP address.
- Additional IP addresses can be added when more capacity is required.

These are AWS-managed resolver endpoints, eliminating the need to run your own DNS resolver instances on AWS and connect them to on-premises DNS infrastructure.

## 3. Inbound Endpoint – On-Premises Resolving AWS Private DNS

### Example Architecture

- An AWS VPC contains an EC2 instance.
- A Route 53 private hosted zone is named `aws.private`.
- The EC2 instance has a DNS record named `app.aws.private`.
- An on-premises data center contains a server named `web.onpremises.private`.
- The on-premises network and AWS are connected using VPN or Direct Connect.

The on-premises DNS resolvers manage the `onpremises.private` domain.

### DNS Resolution Process

1. The on-premises server wants to access `app.aws.private`.
2. It sends a DNS query to its on-premises DNS resolver.
3. The on-premises resolver does not know the AWS private DNS record.
4. Configure conditional forwarding for `aws.private` to the private IP addresses of the Route 53 inbound endpoint.
5. The on-premises DNS resolver forwards the query to the inbound endpoint.
6. The inbound endpoint forwards the query to the Route 53 Resolver.
7. The Route 53 Resolver obtains the record from the private hosted zone.
8. The DNS response is returned to the on-premises server.

The inbound endpoint allows external private networks to resolve AWS private DNS records.

## 4. Outbound Endpoint – AWS Resolving On-Premises Private DNS

The outbound endpoint performs the reverse operation.

### Example Architecture

- An AWS VPC contains an EC2 instance.
- An on-premises data center contains a DNS resolver.
- The on-premises DNS resolver manages `onprem.private`.
- AWS and the on-premises network are connected through VPN or Direct Connect.

### DNS Resolution Process

1. The EC2 instance queries the Route 53 Resolver for `web.onprem.private`.
2. The Route 53 Resolver checks its resolver rules.
3. A forwarding rule matches the `onprem.private` domain.
4. The query is forwarded through the outbound endpoint.
5. The outbound endpoint sends the query to the target IP address of the on-premises DNS resolver.
6. The on-premises DNS resolver looks up the record.
7. The DNS response is returned to the EC2 instance.

The outbound endpoint allows AWS resources to resolve private DNS records managed by external DNS resolvers.

## 5. Route 53 Resolver Rules

Resolver rules control how DNS queries are forwarded from AWS to external DNS resolvers.

They are used with outbound endpoints.

There are three types of resolver rules discussed:

### Forwarding Rules

- Used for conditional DNS forwarding.
- Match DNS queries for a specified domain.
- Forward matching queries to one or more target IP addresses.

Example:

For `onprem.private`, forward DNS queries to the IP addresses of the on-premises DNS resolvers.

### System Rules

- Override forwarding rules.
- Define different resolution behavior for a domain or subdomain.
- Can be used to prevent a forwarding rule from being applied to a particular subdomain.

### Auto-Defined System Rules

These are automatically defined for domains that Route 53 knows how to resolve internally.

Examples include:
- `compute.amazonaws.com`
- `ec2.internal`
- Domains associated with private hosted zones.

### Rule Matching Priority

If multiple resolver rules match a DNS query, Route 53 Resolver chooses the most specific matching rule.

For example, a rule matching `acme.example.com` takes precedence over a less specific rule matching `example.com`.

## 6. Sharing Resolver Rules Across AWS Accounts

Resolver rules can be shared across AWS accounts using AWS Resource Access Manager (AWS RAM).

This allows centralized management:

- A dedicated AWS account manages the resolver rules.
- The rules are shared with other accounts.
- Multiple VPCs can use the shared rules.
- DNS queries from those VPCs are forwarded to the target IP addresses defined in the rules.

This is useful when multiple AWS accounts need to resolve DNS names through a centrally managed on-premises DNS infrastructure.

## 7. Hybrid DNS Architecture Summary

Inbound and outbound endpoints are commonly used together.

| Endpoint | DNS query direction | Purpose |
|---|---|---|
| Inbound | On-premises → AWS | Resolve AWS private DNS names from external networks |
| Outbound | AWS → On-premises | Resolve on-premises private DNS names from AWS |

Both endpoints support DNS resolution between AWS and external private networks.

## 8. Route 53 Resolver DNS Firewall

Route 53 Resolver DNS Firewall is a managed firewall that filters outbound DNS requests passing through the Route 53 Resolver.

### How It Works

1. An EC2 instance makes a DNS query, such as a request for `example.com`.
2. The query passes through the Route 53 Resolver DNS Firewall.
3. The firewall evaluates the request against configured rules.
4. If the domain is blocked, the DNS request is blocked and returns no data.

### Security Use Cases

**Block malicious domains**
- Prevent resources in a VPC from resolving known malicious domains.

**Whitelist trusted domains**
- Allow DNS queries only to trusted domains.

**Prevent DNS exfiltration**
- A compromised application might attempt to send data outside the VPC through DNS queries to a malicious domain.
- DNS Firewall can block queries to those domains, helping prevent DNS exfiltration.

### Management and Logging

- DNS Firewall rules can be managed through AWS Firewall Manager.
- Logs can be sent to CloudWatch Logs.
- Logs can also be sent to Route 53 Resolver Query Logs.

DNS Firewall is an important Route 53 security feature for controlling DNS traffic and protecting against malicious DNS activity.


# Amazon Route 53 – Hybrid DNS and DNS Firewall – Q&A Flashcards

## General Subject Matter

__QUESTION_START__
What is hybrid DNS in AWS, and when is it needed?
__QUESTION_ANSWER__
Hybrid DNS allows DNS queries to be resolved between an AWS VPC and external private networks, such as on-premises networks or other connected VPCs.

It is needed when resources in AWS must resolve private DNS names managed outside AWS, or external systems must resolve AWS private DNS names.

Connectivity can be provided through AWS Direct Connect or AWS VPN.
__QUESTION_END__

__QUESTION_START__
What is the difference between a Route 53 Resolver inbound endpoint and an outbound endpoint?
__QUESTION_ANSWER__
- Inbound endpoint: Allows external DNS resolvers, such as on-premises DNS servers, to forward DNS queries into the Route 53 Resolver to resolve AWS private DNS records.
- Outbound endpoint: Allows the Route 53 Resolver to forward DNS queries to external DNS resolvers, such as on-premises DNS servers, using resolver rules.

Inbound is on-premises to AWS; outbound is AWS to on-premises.
__QUESTION_END__

__QUESTION_START__
How does an inbound endpoint allow an on-premises server to resolve an EC2 instance's private DNS name?
__QUESTION_ANSWER__
1. The on-premises server queries its local DNS resolver for an AWS private DNS name.
2. The on-premises resolver has a conditional forwarding rule for the AWS private domain.
3. It forwards the query to the private IP addresses of the Route 53 inbound endpoint.
4. The inbound endpoint passes the query to the Route 53 Resolver.
5. The Route 53 Resolver obtains the record from the private hosted zone.
6. The answer is returned to the on-premises server.
__QUESTION_END__

__QUESTION_START__
How does an outbound endpoint allow an EC2 instance to resolve an on-premises private DNS name?
__QUESTION_ANSWER__
1. The EC2 instance sends a DNS query to the Route 53 Resolver.
2. The resolver matches the query against a forwarding rule.
3. The query is sent through the outbound endpoint.
4. The outbound endpoint forwards it to the target IP address of the on-premises DNS resolver.
5. The on-premises DNS resolver returns the DNS record.
6. The response is returned to the EC2 instance.
__QUESTION_END__

__QUESTION_START__
What are the three types of Route 53 Resolver rules, and what does each do?
__QUESTION_ANSWER__
- Forwarding rules: Conditionally forward DNS queries for specified domains to target DNS resolver IP addresses.
- System rules: Override forwarding rules and define different resolution behavior for a domain or subdomain.
- Auto-defined system rules: Automatically handle domains that Route 53 knows how to resolve internally, such as `ec2.internal` and private hosted zone domains.
__QUESTION_END__

__QUESTION_START__
How does Route 53 Resolver choose which rule to apply when multiple resolver rules match a DNS query?
__QUESTION_ANSWER__
It chooses the most specific matching rule.

For example, a rule for `acme.example.com` takes precedence over a broader rule for `example.com`.
__QUESTION_END__

__QUESTION_START__
How can Route 53 Resolver rules be shared across multiple AWS accounts?
__QUESTION_ANSWER__
Use AWS Resource Access Manager (AWS RAM).

A dedicated account can centrally manage resolver rules and share them with other accounts, allowing their VPCs to use the shared rules to forward DNS queries to the configured target IP addresses.
__QUESTION_END__

__QUESTION_START__
What is Route 53 Resolver DNS Firewall, and how does it help protect against DNS exfiltration?
__QUESTION_ANSWER__
Route 53 Resolver DNS Firewall filters outbound DNS queries passing through the Route 53 Resolver.

It can block malicious domains or allow only trusted domains.

It helps prevent DNS exfiltration by blocking DNS queries that a compromised application might use to send data to a malicious external domain.

Rules can be managed through AWS Firewall Manager, and logs can be sent to CloudWatch Logs or Route 53 Resolver Query Logs.
__QUESTION_END__

## __EXAM__ Solutions Architecture

__QUESTION_START__
__EXAM__ How would you design hybrid DNS resolution so that on-premises systems can resolve AWS private hosted zone records and AWS resources can resolve on-premises private DNS records?
__QUESTION_ANSWER__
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

__QUESTION_START__
__EXAM__ How would you centrally manage DNS forwarding rules for multiple AWS accounts and VPCs?
__QUESTION_ANSWER__
Create and manage the Route 53 Resolver rules in a dedicated AWS account, then share them with other accounts using AWS Resource Access Manager (AWS RAM).

The other accounts can use the shared rules from their VPCs to forward DNS queries to the configured target IP addresses.
__QUESTION_END__

__QUESTION_START__
__EXAM__ How can you prevent resources in an AWS VPC from resolving malicious domains or using DNS queries to exfiltrate data?
__QUESTION_ANSWER__
Use Route 53 Resolver DNS Firewall.

Configure rules to block malicious domains or allow only trusted domains. DNS Firewall filters outbound DNS queries through the Route 53 Resolver and can help prevent compromised applications from sending data to malicious domains through DNS.

It can be managed through AWS Firewall Manager, with logs sent to CloudWatch Logs or Route 53 Resolver Query Logs.
__QUESTION_END__

# Question Breakdown

| Category | Count |
|---|---:|
| Solutions Architecture | 3 |
| Explicit exam mention | 2 |
| General subject matter | 8 |
| Total unique questions | 11 |

## Solutions Architecture Questions

1. Hybrid DNS design – Combine inbound and outbound endpoints to enable DNS resolution in both directions between AWS and on-premises.
2. Centralized resolver rule management – Share resolver rules across AWS accounts using AWS RAM.
3. DNS security – Use DNS Firewall to block malicious DNS requests and help prevent DNS exfiltration.

## Explicit Exam Mentions

The instructor explicitly introduces hybrid DNS as an advanced use case that comes up frequently in the exam and states that inbound and outbound endpoints will be tested. The instructor also explicitly calls DNS Firewall an important exam topic.

The three Solutions Architecture questions above cover those exam-relevant discussions. The explicit exam count is based on the two exam-related topic discussions, not the number of flashcards.

## General Subject Matter Questions

1. Hybrid DNS – Purpose and when it is needed.
2. Inbound vs. outbound endpoints – Their different directions and purposes.
3. Inbound resolution process – How on-premises systems resolve AWS private records.
4. Outbound resolution process – How AWS systems resolve on-premises private records.
5. Resolver rule types – Forwarding, system and auto-defined system rules.
6. Rule matching – Most specific matching rule takes precedence.
7. AWS RAM – Sharing resolver rules across accounts.
8. DNS Firewall – Filtering DNS requests and preventing DNS exfiltration.


__TODO_START__
He said Hybrid DNS comes up a lot in the EXAM.  I suspect  will not need to spend too much time on it.  Its related to linking on-prem DNS to private/public DNS within AWS.  Although quite useful I suppose, I think it's more for enterprise/government level stuff and the concepts are kinda obtuse.  


__TODO_END__

# AWS Global Accelerator

## 1. What Is AWS Global Accelerator?

AWS Global Accelerator improves application performance by using the internal AWS network to route traffic to your application.

It uses two static Anycast IP addresses for your application.

### How It Works

1. Clients connect to one of the two Anycast IP addresses.
2. Anycast routing directs traffic to an AWS edge location near the client.
3. From the edge location, traffic travels across the private AWS global network.
4. Traffic reaches the application endpoint in the destination AWS Region.

### Example

An application runs behind a public Application Load Balancer in India, while clients are located in:
- Australia
- America
- Europe

Instead of routing traffic across the public internet all the way to India, clients connect to a nearby AWS edge location. Traffic then travels through the AWS network to the application.

## 2. Global Accelerator Endpoints

Global Accelerator supports the following endpoint types:

- Elastic IP addresses.
- EC2 instances.
- Application Load Balancers (ALB).
- Network Load Balancers (NLB).

ALB and NLB endpoints can be public or private.

Global Accelerator supports client IP address preservation, except when using Elastic IP endpoints.

## 3. Performance and Availability Benefits

### Consistent Performance
- Uses the AWS global network.
- Routes traffic through AWS edge locations.
- Provides low-latency routing to application endpoints.

### No DNS Cache Issues
- Uses two static Anycast IP addresses.
- Clients continue connecting to the same IP addresses.
- Failover does not require DNS changes or waiting for DNS TTL expiration.

### Health Checks and Failover
- Global Accelerator monitors endpoint health.
- If an endpoint becomes unhealthy, traffic can fail over to a healthy endpoint.
- The instructor states that failover can happen in less than one minute.
- This also helps during Regional impairments.

### Security
- You only need to allow the two Global Accelerator static IP addresses in your firewalls.
- Global Accelerator integrates with AWS Shield for DDoS protection.

## 4. Traffic Shifting with Global Accelerator

Global Accelerator provides two mechanisms for controlling traffic distribution:

- Traffic dials.
- Endpoint weights.

These allow traffic shifting without DNS caching delays because Global Accelerator uses static Anycast IP addresses and AWS network routing.

### Traffic Dials

Traffic dials control the percentage of traffic directed to an endpoint group in a particular Region.

Example:

| Region | Traffic dial |
|---|---:|
| us-east-1 | 100% |
| eu-west-1 | 0% |

In this example:
- All traffic is directed to the endpoint group in `us-east-1`.
- No traffic is directed to the endpoint group in `eu-west-1`.

You can adjust the percentages to distribute traffic between Regions or set a Region to 0% to remove its traffic.

### Endpoint Weights

Within a Region, individual endpoints have weights that determine their relative share of traffic.

Example:

| Endpoint | Weight |
|---|---:|
| ALB Blue | 90 |
| ALB Green | 10 |

In this example:
- ALB Blue receives approximately 90% of the traffic.
- ALB Green receives approximately 10% of the traffic.

### Use Cases for Traffic Shifting

Traffic dials and endpoint weights support:

- Blue-green deployments.
- Canary deployments.
- Regional migrations.
- Removing traffic from an impaired Region.

Traffic dials control traffic between Regions, while endpoint weights control traffic distribution among endpoints within a Region.

## 5. AWS Global Accelerator vs. Amazon CloudFront

Both services:
- Use the AWS global network.
- Leverage AWS edge locations.
- Integrate with AWS Shield for DDoS protection.

However, they serve different purposes.

### Amazon CloudFront

CloudFront is a content delivery network (CDN).

It delivers content from edge locations, including:
- Cached static content, such as images and videos.
- Dynamic content, such as API responses and dynamic website content.

The content is delivered from the edge whenever possible.

### AWS Global Accelerator

Global Accelerator improves overall application performance by routing traffic through the AWS global network to the application.

- Does not primarily cache content at edge locations.
- Proxies traffic from an edge location to the application.
- Supports HTTP, TCP and UDP.
- Is useful for applications that need improved network performance and fast Regional failover.

### When to Use Global Accelerator

Global Accelerator is a good choice for:

- Non-HTTP applications, such as gaming using UDP.
- IoT applications using MQTT.
- Voice over IP (VoIP).
- HTTP applications that require static IP addresses.
- Applications requiring deterministic, fast Regional failover.

## 6. Key Differences

| Feature | CloudFront | Global Accelerator |
|---|---|---|
| Primary purpose | Content delivery and caching | Application traffic acceleration |
| Edge caching | Yes | No |
| Network | AWS global network | AWS global network |
| Protocols | Primarily HTTP/HTTPS | HTTP, TCP and UDP |
| Static Anycast IPs | Not its primary addressing model | Two static Anycast IPs |
| Non-HTTP applications | Not the intended use case | Supported |
| DDoS protection | AWS Shield integration | AWS Shield integration |
| Regional failover | Content delivery and origin failover capabilities | Endpoint health-based traffic failover |


# AWS Global Accelerator – Q&A Flashcards

## General Subject Matter

__QUESTION_START__
What is AWS Global Accelerator, and how does it route traffic from global clients to an application?
__QUESTION_ANSWER__
AWS Global Accelerator improves application performance by using the AWS global network.

1. It provides two static Anycast IP addresses.
2. Clients connect to one of these IP addresses.
3. Anycast routing directs traffic to a nearby AWS edge location.
4. Traffic travels through the private AWS global network.
5. It reaches the application endpoint in the destination Region.
__QUESTION_END__

__QUESTION_START__
Which endpoint types does AWS Global Accelerator support, and does it preserve the client's IP address?
__QUESTION_ANSWER__
Supported endpoint types:
- Elastic IP addresses.
- EC2 instances.
- Application Load Balancers (ALB).
- Network Load Balancers (NLB).

ALB and NLB endpoints can be public or private.

Global Accelerator supports client IP address preservation, except for Elastic IP endpoints.
__QUESTION_END__

__QUESTION_START__
What are the performance, availability and security benefits of AWS Global Accelerator?
__QUESTION_ANSWER__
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

__QUESTION_START__
What is the difference between traffic dials and endpoint weights in AWS Global Accelerator?
__QUESTION_ANSWER__
- Traffic dials: Control the percentage of traffic directed to an endpoint group in a particular Region.
- Endpoint weights: Control the relative distribution of traffic among individual endpoints within an endpoint group.

Traffic dials control Regional distribution; endpoint weights control distribution within a Region.
__QUESTION_END__

__QUESTION_START__
How can AWS Global Accelerator support blue-green deployments, canary deployments and Regional migrations?
__QUESTION_ANSWER__
Use traffic dials and endpoint weights.

- Blue-green deployments: Assign different weights to blue and green endpoints.
- Canary deployments: Send a smaller percentage of traffic to a new endpoint using weights.
- Regional migrations: Adjust traffic dials to move traffic from one Region to another.
- Regional failover: Set an impaired Region's traffic dial to 0% and direct traffic to a healthy Region.
__QUESTION_END__

## __EXAM__ Solutions Architecture

__QUESTION_START__
__EXAM__ What is the difference between Amazon CloudFront and AWS Global Accelerator, and when should you choose each service?
__QUESTION_ANSWER__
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

# Question Breakdown

| Category | Count |
|---|---:|
| Solutions Architecture | 1 |
| Explicit exam mention | 1 |
| General subject matter | 5 |
| Total unique questions | 6 |

## Solutions Architecture Questions

1. CloudFront vs. Global Accelerator – Choosing the appropriate service based on caching, protocols, application requirements, static IP addresses and Regional failover.

## Explicit Exam Mentions

The instructor does not explicitly say that a particular question or topic will appear on the exam. Therefore, there are no separately identified exam-specific questions.

The instructor does introduce the CloudFront vs. Global Accelerator comparison as a service-selection discussion, which is classified as Solutions Architecture.

## General Subject Matter Questions

1. Global Accelerator operation – Anycast IPs, edge locations and the AWS network.
2. Endpoint types – Supported endpoints and client IP preservation.
3. Benefits – Performance, health checks, failover and security.
4. Traffic controls – Traffic dials versus endpoint weights.
5. Deployment patterns – Blue-green, canary and Regional migration.


__TODO_START__
The concept is that inbound traffic goes from public edge into internal AWS network to your location.  Underlying theory is that AWS's network will be faster than the internet, maybe also better protected?

__TODO_END__

# Comparing AWS Web Layer and Application Layer Architectures

The lecture compares different options for building the web layer and application layer in AWS.

The architectures covered are:

1. EC2 with an Elastic IP
2. EC2 with Route 53
3. Application Load Balancer (ALB) + Auto Scaling Group (ASG)
4. ALB + ECS on EC2
5. ALB + ECS on Fargate
6. ALB + Lambda
7. API Gateway + Lambda
8. API Gateway + AWS Service
9. API Gateway + HTTP backend

## 1. EC2 with an Elastic IP

This architecture uses a primary EC2 instance with an Elastic IP address and a standby EC2 instance.

### How it works
- The user communicates with the public EC2 instance using its Elastic IP.
- A second EC2 instance is maintained as a standby.
- If the primary instance fails, the Elastic IP address is moved to the standby instance.
- Clients continue communicating with the same IP address, so they do not need to change their destination.

### Advantages
- Provides quick failover.
- Clients should not notice the change because they continue using the same Elastic IP.
- Useful when clients must connect using a static public IP address.
- Cheap and relatively simple.

### Disadvantages
- Does not scale horizontally.
- Only one EC2 instance can serve traffic at any given time.

## 2. EC2 with Route 53

This architecture uses Route 53 DNS-based load balancing to distribute users across multiple EC2 instances.

### How it works
- Multiple public EC2 instances are available.
- Users perform a DNS query against Route 53.
- Route 53 returns an A record containing an EC2 instance address.
- Different DNS responses can direct users to different EC2 instances.

This is called **DNS-based load balancing** because the distribution happens through DNS responses.

### Problems with instance termination
If an EC2 instance is terminated, some users may continue trying to reach it because they have an outdated DNS response.

Route 53 TTL determines how long DNS information can remain cached by clients.

For example:
- If the TTL is one hour, some clients may continue using an outdated result for up to that period.
- Even with health checks, clients may not immediately receive updated DNS results.

### Adding new instances
When a new instance is added:
- Existing clients may continue using their cached DNS results.
- The new instance may not receive its full share of traffic immediately.
- Clients must re-resolve DNS to receive the new results.

### Client-side considerations
Clients may need logic to handle hostname resolution failures.

For example, if a hostname does not work, the client could force another DNS query and try the updated DNS results.

### Summary
- Supports multiple EC2 instances.
- Provides DNS-based load balancing.
- DNS TTL can delay failover and traffic redistribution.
- Works, but is not perfect.

## 3. ALB + Auto Scaling Group

This is a very common AWS architecture.

### Architecture
- Route 53 points to an Application Load Balancer using an alias record.
- The ALB performs health checks.
- The ALB is configured across multiple Availability Zones.
- An Auto Scaling Group manages EC2 instances across those Availability Zones.

### Advantages
- Scales horizontally.
- New instances added to the Auto Scaling Group can receive traffic through the load balancer as soon as they are in service.
- Users are not sent to instances that are out of service because of ALB health checks.
- Supports Multi-AZ deployment.
- CloudWatch can be used to scale the Auto Scaling Group.
- Cross-zone load balancing can distribute traffic evenly across Availability Zones.

### Scaling limitations
Scaling takes time because:
1. The EC2 instance must start.
2. The EC2 instance must run its user data bootstrap script.
3. The instance must become ready to serve traffic.

Using an AMI that already includes the required configuration and application components can speed up startup.

The instructor describes scaling as taking a few minutes, which is acceptable for many architectures.

### ALB limitations
- The ALB is elastic, but it cannot necessarily handle sudden, massive demand increases immediately.
- If a massive traffic peak is expected, the ALB may need to be pre-warmed.
- If instances become overloaded, requests may be lost and clients may need to retry.

### CPU target utilization
A useful target CPU utilization range for Auto Scaling is approximately **40%–70%**, depending on the application.

## 4. ALB + ECS on EC2

This architecture is similar to ALB + ASG, but the EC2 instances run ECS tasks rather than running the application directly.

### How it works
- The ALB distributes traffic to ECS tasks.
- ECS runs Docker containers on EC2 instances.
- The EC2 instances are backed by an Auto Scaling Group.

### Dynamic port mapping
ECS supports dynamic port mapping.

This allows multiple tasks of the same application to run on a single EC2 instance, potentially improving instance utilization.

### Scaling challenges
There are two separate scaling concerns:

1. Scaling the EC2 instances through the Auto Scaling Group.
2. Scaling the ECS service and its tasks.

Orchestrating ECS service auto-scaling alongside ASG auto-scaling can be difficult.

Separate scaling rules may be required for:
- The EC2 instances running the tasks.
- The ECS service running the tasks.

## 5. ALB + ECS on Fargate

Fargate avoids the need to manage EC2 instances or an Auto Scaling Group.

### How it works
- The ALB distributes traffic to ECS tasks.
- The application runs in Docker containers.
- Fargate launches the tasks on the AWS network.
- ECS service auto-scaling manages the number of tasks.

### Advantages
- No EC2 instances to manage.
- No Auto Scaling Group required.
- Service auto-scaling is straightforward.
- Tasks can become available quickly because there is no need to launch an EC2 instance first.
- Only the Docker container needs to be launched.

### Limitations
- The ALB can still be a limitation during sudden traffic peaks.

### Serverless consideration
The application tier is serverless because it runs on Fargate.

The instructor prefers describing the ALB as **managed**, rather than serverless, because it does not scale in the same way.

This is a common architecture that provides scalability without requiring the customer to manage EC2 instances.

## 6. ALB + Lambda

An Application Load Balancer can use Lambda functions as target groups.

### How it works
- The ALB receives HTTP or HTTPS requests.
- It forwards requests to Lambda functions.
- Lambda provides automatic scaling.

### Advantages
- Provides a simple way to expose Lambda functions over HTTP or HTTPS.
- Does not require using all the features of API Gateway.
- Can provide significant cost savings compared with API Gateway. The instructor estimates approximately 10x–20x, depending on the situation.
- Can be combined with AWS WAF for security.
- Useful for hybrid microservices.

### Hybrid microservices example
An architecture can combine:
- ECS for requests handled by Docker containers.
- Lambda for requests handled by simpler functions.

The choice depends on the workload.

### Limitations
- Lambda runtime limitations apply.
- Lambda has specific runtimes and also supports custom runtimes.
- If Docker containers are required, ECS is recommended instead.
- The instructor mentions a default limit of 1,000 concurrent Lambda executions.

## 7. API Gateway + Lambda

This is a well-known serverless architecture.

### Advantages
- Fully serverless.
- Scales automatically.
- Charges based on requests.
- API Gateway provides additional API management features.

### API Gateway features
- Authentication.
- Rate limiting.
- Caching.
- API keys.

### Limits
The instructor identifies these soft limits:
- API Gateway: 10,000 requests per second.
- Lambda: 1,000 concurrent executions.

Both limits can be increased.

### Latency considerations
Lambda cold starts can add latency to some requests.

Latency may become more noticeable when multiple architectures or services are chained together.

### Tracing
API Gateway integrates with AWS X-Ray.

This allows tracing of requests throughout the infrastructure.

## 8. API Gateway + AWS Service

API Gateway can integrate directly with AWS services, acting as a proxy.

Examples include:
- Amazon SQS
- Amazon SNS
- AWS Step Functions

### Example: API Gateway and SQS

One possible architecture is:

Client → API Gateway → Lambda → SQS

However, the instructor recommends a simpler architecture:

Client → API Gateway → SQS

### Why direct integration is better
Using API Gateway to integrate directly with SQS:

- Reduces latency.
- Reduces cost.
- Avoids invoking Lambda.
- Does not consume Lambda concurrent execution capacity.
- Eliminates custom Lambda code that would otherwise need to be maintained.
- Exposes AWS services securely through API Gateway.

### Payload limitation
API Gateway has a payload limit of **10 MB**.

This can be a problem when using API Gateway as a proxy for S3.

## 9. API Gateway + HTTP Backend

API Gateway can also connect to an HTTP backend.

Examples include:
- On-premises servers.
- An Application Load Balancer.
- Third-party HTTP services.

### Purpose
This architecture is useful when an existing HTTP backend needs API Gateway features placed in front of it.

These features include:
- Authentication.
- Rate control.
- API keys.
- Caching.

## Summary

The lecture compares nine ways to implement the web and application layers in AWS.

The main architectural considerations are:
- Whether the architecture scales horizontally.
- Whether EC2 instances need to be managed.
- How quickly new capacity becomes available.
- Whether scaling is managed by an ASG, ECS, Fargate, or Lambda.
- Whether API Gateway features are required.
- Whether DNS-based routing introduces TTL delays.
- Whether direct integration with AWS services can eliminate unnecessary Lambda functions.


__QUESTION_START__
What are the nine web layer and application layer architectures compared in this lecture?
__QUESTION_ANSWER__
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

__QUESTION_START__
How does EC2 with an Elastic IP provide failover, and what are its advantages and limitations?
__QUESTION_ANSWER__
A primary EC2 instance serves traffic using an Elastic IP, while a second EC2 instance remains on standby. During a failure, the Elastic IP is moved to the standby instance.

Advantages:
- Quick failover.
- Clients continue using the same static IP address.
- Relatively cheap and simple.

Limitation:
- Does not scale horizontally because only one EC2 instance serves traffic at a time.
__QUESTION_END__

__QUESTION_START__
How does Route 53 provide DNS-based load balancing across EC2 instances, and what limitations does DNS TTL introduce?
__QUESTION_ANSWER__
Route 53 returns DNS A records that direct users to different EC2 instances. This distributes traffic through DNS responses.

Limitations:
- Clients may cache outdated DNS results.
- If an instance is terminated, some clients may continue trying to reach it until their cached DNS information expires.
- New instances may not receive their full share of traffic immediately because clients must re-resolve DNS.
- Health checks do not eliminate the delay caused by cached DNS results.
__QUESTION_END__

__QUESTION_START__
Why might a client need to perform another DNS query when using Route 53 for DNS-based load balancing?
__QUESTION_ANSWER__
If a hostname resolution result points to an unavailable EC2 instance, the client may need logic to force another DNS query and obtain updated DNS results so it can try another destination.
__QUESTION_END__

__QUESTION_START__
How does an ALB combined with an Auto Scaling Group distribute traffic and handle unhealthy EC2 instances?
__QUESTION_ANSWER__
Route 53 points to the ALB using an alias record. The ALB performs health checks and distributes traffic across EC2 instances managed by an Auto Scaling Group, typically across multiple Availability Zones.

The ALB does not send users to instances that are out of service.
__QUESTION_END__

__QUESTION_START__
Why can scaling an ALB + ASG architecture take several minutes, and how can an AMI help?
__QUESTION_ANSWER__
Scaling requires:
1. Starting the EC2 instance.
2. Running its user data bootstrap script.
3. Getting the instance ready to serve traffic.

An AMI that already contains the required configuration and application components can reduce startup time.
__QUESTION_END__

__QUESTION_START__
What are the ALB and EC2 scaling considerations in an ALB + ASG architecture?
__QUESTION_ANSWER__
- The ALB is elastic, but may not immediately handle sudden, massive traffic peaks. It may need to be pre-warmed when a large increase is expected.
- Overloaded instances may lose requests, requiring clients to retry.
- CloudWatch can be used to scale the ASG.
- Cross-zone load balancing can distribute traffic evenly across Availability Zones.
- The instructor suggests a CPU target utilization of approximately 40%–70%, depending on the application.
__QUESTION_END__

__QUESTION_START__
How does ALB + ECS on EC2 differ from ALB + ASG, and what is dynamic port mapping?
__QUESTION_ANSWER__
Instead of running the application directly on EC2 instances, the instances run Docker containers managed by ECS.

Dynamic port mapping allows multiple tasks of the same application to run on one EC2 instance, potentially maximizing instance utilization.
__QUESTION_END__

__QUESTION_START__
Why can scaling ECS on EC2 be difficult?
__QUESTION_ANSWER__
Two scaling mechanisms must be coordinated:
1. Auto Scaling Group scaling for the EC2 instances.
2. ECS service auto-scaling for the tasks.

Separate scaling rules may be required for the EC2 infrastructure and the ECS service.
__QUESTION_END__

__QUESTION_START__
How does ALB + ECS on Fargate simplify scaling compared with ALB + ECS on EC2?
__QUESTION_ANSWER__
Fargate removes the need to manage EC2 instances and an Auto Scaling Group. ECS service auto-scaling manages the tasks, which are launched on the AWS network.

Because there is no need to launch an EC2 instance first, new capacity can become available more quickly.
__QUESTION_END__

__QUESTION_START__
In ALB + ECS on Fargate, which tier is serverless, and how does the instructor describe the ALB?
__QUESTION_ANSWER__
The application tier is serverless because it runs on Fargate.

The instructor describes the ALB as managed rather than serverless because it does not scale in the same way.
__QUESTION_END__

__QUESTION_START__
How does an ALB integrate with Lambda, and when is this architecture useful?
__QUESTION_ANSWER__
An ALB can use Lambda functions as target groups, exposing Lambda functions through HTTP or HTTPS.

It is useful when:
- A simple HTTP/HTTPS interface is needed without all API Gateway features.
- Lambda's automatic scaling is beneficial.
- Cost savings are important.
- A hybrid microservices architecture needs both ECS and Lambda.
- AWS WAF is needed in front of the ALB.
__QUESTION_END__

__QUESTION_START__
Why might ECS be recommended instead of Lambda when an application requires Docker containers?
__QUESTION_ANSWER__
Lambda uses specific runtimes or custom runtimes. When Docker containers are required, the instructor recommends using ECS instead.
__QUESTION_END__

__QUESTION_START__
What are the main features and scaling limits discussed for API Gateway + Lambda?
__QUESTION_ANSWER__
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

__QUESTION_START__
How can Lambda cold starts affect API Gateway + Lambda, and what service supports request tracing?
__QUESTION_ANSWER__
Lambda cold starts can add latency to some requests. Latency may become more noticeable when multiple services or architectures are chained together.

AWS X-Ray integrates with API Gateway to provide request tracing throughout the infrastructure.
__QUESTION_END__

__QUESTION_START__
Why is direct API Gateway integration with SQS preferable to using Lambda as an intermediary?
__QUESTION_ANSWER__
Instead of Client → API Gateway → Lambda → SQS, the recommended architecture is Client → API Gateway → SQS.

Direct integration:
- Reduces latency.
- Reduces cost.
- Avoids invoking Lambda.
- Does not consume Lambda concurrency capacity.
- Avoids maintaining custom Lambda code.
- Exposes the AWS service securely through API Gateway.
__QUESTION_END__

__QUESTION_START__
Which AWS services can API Gateway integrate with directly, and what payload limitation should be considered?
__QUESTION_ANSWER__
Examples include:
- Amazon SQS.
- Amazon SNS.
- AWS Step Functions.

API Gateway has a 10 MB payload limit, which can be problematic when using it as a proxy for S3.
__QUESTION_END__

__QUESTION_START__
When would you use API Gateway in front of an HTTP backend such as an ALB?
__QUESTION_ANSWER__
When an existing HTTP backend needs API Gateway features such as authentication, rate control, API keys, and caching.

The backend could be an on-premises server, an ALB, or a third-party HTTP service.
__QUESTION_END__

## Question Breakdown

| Category | Count | Explanation |
|---|---:|---|
| Solutions Architecture | 18 | All 18 questions cover the solution architectures explicitly compared and discussed in this lecture. |
| Explicit exam-specific | 0 | The instructor does not explicitly mention the exam or identify any material as exam-specific. |
| General subject matter | 18 | All questions test the AWS services, features, limitations, and architectural trade-offs discussed. |
| **Total unique questions** | **18** | No duplicate questions. |

Note: The instructor explicitly introduces this lecture as a comparison of options used in **solution architecture**. Therefore, all 18 questions are categorized as Solutions Architecture discussions. They are not separately counted as exam-specific.


__TODO_START__
Need to memorize the various patterns.. this is __IMPORTANT__ and will be on the __EXAM__.   Just need to understand the patterns pros/cons

Understand pre-warm the ALB, what is the benefit how is done, more importantly __why__ is it necessary.. What about the ALB causes slow-at-start?
__TODO_END__

localstack

# AWS Outposts

## 1. What Is Hybrid Cloud?

A hybrid cloud is an environment where a business maintains both:
- On-premises infrastructure.
- Cloud infrastructure, such as AWS.

### Managing hybrid cloud environments

Businesses operating hybrid cloud environments often have two separate ways of managing IT systems:

**Cloud infrastructure**
- AWS Management Console.
- AWS CLI.
- AWS APIs.

**On-premises infrastructure**
- Separate management tools.
- Different APIs.
- Different technical skill sets.

Managing two different environments can become complicated.

## 2. What Is AWS Outposts?

AWS Outposts is designed to make it easier for businesses to operate hybrid cloud environments.

Outposts consists of server racks installed within a customer's on-premises infrastructure.

AWS installs and manages these racks, which come preloaded with AWS services.

This allows businesses to use AWS infrastructure, services, APIs, and tools directly within their own data centers, in much the same way they use AWS in the cloud.

### Physical security responsibility

There is an important difference between running an EC2 instance in an AWS data center and running one on an Outposts rack in your own data center.

With Outposts, the customer is responsible for the physical security of the rack because it is located inside the customer's data center.

## 3. Benefits of AWS Outposts

### Low-latency access
Provides low-latency access to on-premises systems.

### Local data processing
Data can be processed locally and may never need to leave the on-premises environment or travel to the AWS Region.

### Data residency
Data can remain within the customer's own data center.

### Easier migration
Businesses can migrate workloads in stages:
1. Move from traditional on-premises infrastructure to Outposts.
2. Move from Outposts to the AWS Cloud when ready.

### Fully managed service
AWS manages the Outposts service and infrastructure.

## 4. AWS Services Available on Outposts

The instructor identifies the following services as available on Outposts:

- Amazon EC2
- Amazon EBS
- Amazon S3
- Amazon EKS
- Amazon ECS
- Amazon RDS
- Amazon EMR

These services allow customers to extend AWS capabilities directly into their own on-premises infrastructure.

## 5. Amazon S3 on AWS Outposts

Amazon S3 on Outposts allows customers to store and retrieve data locally using S3 APIs.

### Benefits
- Keeps data close to on-premises applications.
- Reduces data transfers to AWS Regions.
- Allows applications to access locally stored data.

### S3 Outposts storage class
S3 on Outposts uses a specific storage class called **S3 Outposts**.

### Default encryption
The default encryption scheme for data on Outposts is **SSE-S3**.

## 6. Accessing S3 Data on Outposts

The instructor describes two ways to make Outposts data available to applications.

### Option 1: S3 Access Point

1. Store data in S3 on Outposts.
2. Create an S3 access point for the Outposts bucket.
3. Configure security through the access point.
4. Allow an EC2 instance in your VPC to access S3 on Outposts through that access point.

This allows access to the locally stored data while managing access security.

### Option 2: AWS DataSync

Use AWS DataSync to synchronize data from S3 on Outposts to an Amazon S3 bucket in an AWS Region.

EC2 instances can then access the data directly from the cloud S3 bucket.

## Summary

AWS Outposts extends AWS infrastructure and services into a customer's on-premises data center.

Key characteristics:
- Provides a consistent AWS experience across cloud and on-premises environments.
- AWS installs and manages the Outposts infrastructure.
- The customer remains responsible for physical security of the rack.
- Supports low-latency access, local processing, and data residency.
- Supports a staged migration from on-premises infrastructure to Outposts and eventually to AWS.
- S3 on Outposts supports local storage through S3 APIs, with access through S3 access points or synchronization using DataSync.


__QUESTION_START__
What is AWS Outposts, and what is its use case?

_hybrid cloud_
__QUESTION_ANSWER__
AWS Outposts is a fully managed service that provides AWS infrastructure, services, APIs, and tools through server racks installed in a customer's on-premises data center.

**Use cases:**
- Hybrid cloud environments where businesses want a consistent AWS experience across cloud and on-premises infrastructure.
- Low-latency access to on-premises systems.
- Local data processing when data must remain within the customer's data center.
- Data residency requirements.
- Gradual migration from traditional on-premises infrastructure to AWS.
__QUESTION_END__

# AWS Local Zones

## 1. What Are AWS Local Zones?

AWS Local Zones allow you to place selected AWS services closer to end users to support latency-sensitive applications.

They extend an AWS Region into one or more additional geographic locations.

These locations are called **Local Zones**, rather than Availability Zones.

### Purpose
- Bring compute, storage, databases, and other selected AWS services closer to users.
- Reduce latency for applications that require fast responses.
- Extend an existing AWS Region into additional geographic locations.

## 2. Supported Services

The instructor identifies the following services as compatible with Local Zones:

- Amazon EC2
- Amazon RDS
- Amazon ECS
- Amazon EBS
- Amazon ElastiCache
- AWS Direct Connect

## 3. Example: Northern Virginia Region (us-east-1)

The Northern Virginia Region (us-east-1) has six Availability Zones by default.

AWS can extend this Region with Local Zones in additional cities, including:
- Boston
- Chicago
- Dallas
- Houston
- Miami

For example, if a business has users in Boston and needs low-latency application access, it can enable the Boston Local Zone.

## 4. How Local Zones Work with a VPC

A VPC can be extended across the Region's Availability Zones and enabled Local Zones.

This allows resources such as EC2 instances to be deployed closer to users.

Example:
1. Use the us-east-1 Region.
2. Enable the Boston Local Zone.
3. Create a subnet associated with the Boston Local Zone.
4. Launch an EC2 instance into that subnet.

This allows the application to run closer to users in Boston.

## 5. Enabling a Local Zone in the AWS Console

The instructor demonstrates enabling a Local Zone through the EC2 console.

### Example: Ireland vs. Northern Virginia

**Europe (Ireland):**
- Has three Availability Zones.
- The instructor's console example shows no Local Zones.

**US East (Northern Virginia):**
- Has six Availability Zones.
- Also provides Local Zones and Wavelength Zones.

### Steps to enable Boston Local Zone

1. Open the EC2 console.
2. Select the us-east-1 Region.
3. Navigate to Settings → Zones.
4. Locate the Boston Local Zone.
5. Manage the zone settings.
6. Enable the Boston Local Zone.
7. Update the zone group and confirm.
8. Refresh the console to verify that the Local Zone is enabled.

The Boston Local Zone is identified as `us-east-1-bos-1`.

## 6. Creating a Subnet in a Local Zone

After enabling the Local Zone, you can create a subnet associated with it.

The instructor demonstrates:

1. Open the VPC subnet creation process.
2. Select the VPC.
3. Give the subnet a name, such as Boston subnet.
4. Select the Boston Local Zone (`us-east-1-bos-1`).
5. Specify a CIDR block.

Example CIDR block used:

`172.31.96.0/20`

After creating the subnet, refresh the EC2 launch wizard.

The new Boston subnet becomes available for selection when launching an EC2 instance.

This allows the EC2 instance to be deployed in the Boston Local Zone rather than a standard Availability Zone.

## 7. Exam Considerations

The instructor explicitly states that the detailed subnet creation and CIDR configuration are advanced networking material and __are not expected to be asked on the exam__.

The key concept is understanding that Local Zones extend AWS Regions into additional geographic locations so applications can run closer to end users and reduce latency.


__QUESTION_START__
What is an AWS Local Zone, and what are its use cases?
__QUESTION_ANSWER__
An AWS Local Zone extends an AWS Region into an additional geographic location, allowing selected AWS services to run closer to end users.

**Use cases:**
- Running latency-sensitive applications.
- Providing low-latency access to users in specific geographic locations.
- Deploying compute, storage, and database resources closer to users.
- Supporting applications that need faster access to local users, such as deploying an EC2 instance in Boston for users in Boston.
__QUESTION_END__

__TODO_START__
Play with a localzone EC2 launch.. It doesn't necessary have to go live but at least look at it
__TODO_END__
